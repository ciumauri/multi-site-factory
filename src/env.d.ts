/// <reference path="../.astro/types.d.ts" />
declare namespace App {
  interface Locals {
    siteConfig: {
      id: string;
      domain: string;
      name: string;
      theme: {
        primary: string;
        secondary: string;
        dark: string;
        surface: string;
      };
      contentFolder: string;
      leadMagnet: string;
      calculatorType: string;
      logo: {
        letter: string;
        icon?: string;
      };
      contact: {
        email: string;
        phone: string;
        address: string;
      };
      fonts: {
        primary: string;
        secondary?: string;
      };
      navigation: {
        [key: string]: string;
      };
    };
  }
}
