/// <reference path="../.astro/types.d.ts" />
declare namespace App {
  interface Locals {
    siteConfig: {
      id: string;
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
    };
  }
}
