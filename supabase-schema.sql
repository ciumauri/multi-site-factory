-- Schema do Banco de Dados FinOps Blog Engine
-- Execute este SQL no editor do Supabase

-- Tabela de Leads (Quem baixou seus scripts/calculadoras)
CREATE TABLE IF NOT EXISTS leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  source_post TEXT, -- De qual post o lead veio
  interest_area TEXT NOT NULL, -- Ex: finops-blog, prive-blog, AWS
  site_id TEXT, -- finops | prive | techcorp (multi-site)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Migração se a tabela já existir sem site_id:
-- ALTER TABLE leads ADD COLUMN IF NOT EXISTS site_id TEXT;

-- Tabela de Cliques em Afiliados (Para você saber o que dá dinheiro)
CREATE TABLE IF NOT EXISTS affiliate_clicks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tool_name TEXT UNIQUE NOT NULL,
  click_count INTEGER DEFAULT 1,
  last_click TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads(email);
CREATE INDEX IF NOT EXISTS idx_leads_interest_area ON leads(interest_area);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at);
CREATE INDEX IF NOT EXISTS idx_leads_site_id ON leads(site_id);
CREATE INDEX IF NOT EXISTS idx_affiliate_tool_name ON affiliate_clicks(tool_name);

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_leads_updated_at 
    BEFORE UPDATE ON leads 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();

-- Função para incrementar cliques de afiliado
CREATE OR REPLACE FUNCTION increment_affiliate_click(tool_name_param TEXT)
RETURNS VOID AS $$
BEGIN
    INSERT INTO affiliate_clicks (tool_name, click_count, last_click)
    VALUES (tool_name_param, 1, NOW())
    ON CONFLICT (tool_name)
    DO UPDATE SET 
        click_count = affiliate_clicks.click_count + 1,
        last_click = NOW();
END;
$$ LANGUAGE plpgsql;

-- Políticas de Segurança (RLS - Row Level Security)
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE affiliate_clicks ENABLE ROW LEVEL SECURITY;

-- Políticas para a tabela leads
CREATE POLICY "Users can view their own leads" ON leads
    FOR SELECT USING (true);

CREATE POLICY "Users can insert leads" ON leads
    FOR INSERT WITH CHECK (true);

-- Políticas para a tabela affiliate_clicks
CREATE POLICY "Users can view affiliate clicks" ON affiliate_clicks
    FOR SELECT USING (true);

CREATE POLICY "Users can update affiliate clicks" ON affiliate_clicks
    FOR UPDATE USING (true);

-- Dados de exemplo (opcional)
INSERT INTO affiliate_clicks (tool_name, click_count) VALUES 
('AWS Calculator', 0),
('Azure Monitor', 0),
('GCP Cost Analysis', 0),
('Kubernetes Optimizer', 0)
ON CONFLICT (tool_name) DO NOTHING;

-- Comentários para documentação
COMMENT ON TABLE leads IS 'Leads capturados através do blog e calculadoras FinOps';
COMMENT ON TABLE affiliate_clicks IS 'Contagem de cliques em ferramentas afiliadas para análise de performance';
COMMENT ON COLUMN leads.interest_area IS 'Área de interesse do lead: AWS, Azure, GCP, Kubernetes, etc';
COMMENT ON COLUMN leads.source_post IS 'Post do blog onde o lead foi capturado';
