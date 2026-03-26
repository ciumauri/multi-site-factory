import type { APIRoute } from 'astro';
import { supabase, type Lead } from '../../lib/supabase';
import { sendEmail, generateWelcomeEmail } from '../../lib/resend';

export const POST: APIRoute = async ({ request }) => {
  try {
    const { email, interest_area = 'general', source_post } = await request.json();

    // Validação básica
    if (!email || !email.includes('@')) {
      return new Response(
        JSON.stringify({ error: 'Email inválido' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Salvar no Supabase
    const lead: Partial<Lead> = {
      email,
      interest_area,
      source_post,
    };

    const { data, error } = await supabase
      .from('leads')
      .insert([lead])
      .select();

    if (error) {
      console.error('Error saving lead:', error);
      return new Response(
        JSON.stringify({ error: 'Erro ao salvar email' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Enviar email com o lead magnet
    const { subject, html } = generateWelcomeEmail(interest_area);
    const emailResult = await sendEmail({
      to: email,
      subject,
      html,
    });

    if (!emailResult.success) {
      console.error('Error sending welcome email:', emailResult.error);
      // Não falhar completamente se o email não for enviado
    }

    // Registrar clique em afiliado (se houver)
    if (interest_area === 'aws') {
      await supabase.rpc('increment_affiliate_click', {
        tool_name: 'AWS Calculator'
      });
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        lead: data?.[0],
        message: 'Email cadastrado com sucesso! Verifique sua caixa de entrada.'
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in subscribe API:', error);
    return new Response(
      JSON.stringify({ error: 'Erro interno do servidor' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
};

export const GET: APIRoute = () => {
  return new Response(
    JSON.stringify({ error: 'Método não permitido' }),
    { status: 405, headers: { 'Content-Type': 'application/json' } }
  );
};
