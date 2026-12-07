import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { typoProfonde } from './lib/typo';

// ADR-002 : limites de caractères de la copie validée. Le build échoue si un texte dépasse.
const t = (max = 400) => z.string().max(max);
const chiffre = z.object({ chiffre: t(12), texte: t(70) });
const maillon = z.object({ nom: t(30), valeur: t(12) });
const lien = z.object({ texte: t(40), href: t(80).optional(), modale: z.boolean().optional() });
const option = z.object({ valeur: t(20), texte: t(60) });
const champ = z.object({
  libelle: t(40),
  manquant: t(90),
  options: z.array(option).optional(),
  exemple: t(40).optional(),
  invalide: t(90).optional(),
});

const page = defineCollection({
  loader: file('src/content/page/accueil.yaml'),
  schema: z
    .object({
      seo: z.object({
        titre: t(60),
        description: t(155),
        partageTitre: t(60),
        partageDescription: t(155),
        partageAlt: t(125),
      }),
      general: z.record(z.string(), t(60)),
      nav: z.object({
        liens: z.array(z.object({ texte: t(20), ancre: t(30) })),
        connexion: t(20),
        demo: t(18),
        demoMobile: t(14),
      }),
      hero: z.object({
        surtitreBadge: t(12),
        surtitre: t(28),
        titre: t(60),
        chapo: t(160),
        boutonPrincipal: t(24),
        boutonSecondaire: t(24),
        sousBoutons: t(60),
        preuves: z.array(z.object({ chiffre: t(6), texte: t(40) })),
        ecran: z.object({
          alt: t(125),
          fil: t(),
          page: t(),
          client: t(),
          initiales: t(3),
          lot: t(),
          lotDetail: t(),
          colonnes: z.array(t(40)).length(3),
          signale: t(),
          fournisseur: t(),
          fournisseurDetail: t(),
          lots: z.array(maillon),
          clients: z.array(maillon),
          statut: t(),
          action: t(),
        }),
      }),
      salon: z.object({ surtitre: t(40), titre: t(60), chapo: t(160), boutonPrincipal: t(24) }),
      preuve: z.object({
        etiquette: t(40),
        logos: z.array(t(30)).length(12),
        chiffres: z.array(chiffre).length(3),
      }),
      probleme: z.object({
        titre: t(60),
        moment: t(20),
        scenario: t(320),
        faits: z.array(z.object({ icone: t(20), titre: t(40), texte: t(160) })).length(3),
        sources: t(),
      }),
      fonctionnement: z.object({
        surtitre: t(40),
        titre: t(60),
        etapesLibelle: t(20),
        etapes: z
          .array(z.object({ etiquette: t(12), court: t(12), titre: t(50), texte: t(150) }))
          .length(3),
        lancer: t(24),
      }),
      demo: z.any(), // ponytail: données de la démo, figées par la spec de la démo ; pas de limite de copie.
      temoignage: z.object({
        photoAlt: t(125),
        titre: t(60),
        citation: t(280),
        nom: t(40),
        fonction: t(80),
        chiffres: z.array(z.object({ chiffre: t(12), texte: t(50) })).length(3),
      }),
      decideurs: z.object({
        titre: t(60),
        qualite: z.object({ etiquette: t(20), titre: t(45), texte: t(190), illustration: z.any() }),
        direction: z.object({
          etiquette: t(20),
          titre: t(45),
          texte: t(190),
          illustration: z.any(),
        }),
        informatique: z.object({
          etiquette: t(20),
          titre: t(45),
          texte: t(190),
          illustration: z.any(),
        }),
        transmettre: t(60),
      }),
      deploiement: z.object({
        titre: t(60),
        semaines: z.array(z.object({ titre: t(20), texte: t(70) })).length(4),
        securite: z.object({
          titre: t(60),
          points: z.array(z.object({ icone: t(20), texte: t(120) })),
          lien: t(60),
        }),
        integrations: z.object({ titre: t(60), texte: t(200), schema: z.any() }),
      }),
      tarifs: z.object({
        titre: t(60),
        aPartirDe: t(20),
        prix: z.number(),
        devise: t(2),
        taxe: t(4),
        unite: t(70),
        bouton: t(24),
        inclusTitre: t(40),
        inclus: z.array(t(70)).min(4).max(6),
        variationTitre: t(40),
        variation: z.array(t(70)).length(3),
        groupes: t(60),
      }),
      faq: z.object({
        titre: t(60),
        questions: z.array(z.object({ question: t(80), reponse: t(300) })).length(8),
      }),
      demande: z.object({
        titre: t(60),
        chapo: t(160),
        choisir: t(20),
        champs: z.object({ activite: champ, effectif: champ, sites: champ, email: champ }),
        resumeErreurs: t(40),
        bouton: t(24),
        sousBouton: t(80),
        grandCompte: t(90),
        horsCible: z.object({ titre: t(60), texte: t(180), lien: t(60) }),
        mention: t(80),
        confidentialite: t(20),
        sansJs: t(),
        sansJsLien: t(60),
      }),
      pied: z.object({
        colonnes: z.array(z.object({ titre: t(30), liens: z.array(lien) })),
        informationsTitre: t(30),
        informations: z.array(lien),
        presentation: t(110),
        projetEtude: t(110),
      }),
      modale: z.object({
        surtitre: t(40),
        titre: t(45),
        contexteFormulaire: t(80),
        contexteLien: t(80),
        texte: t(220),
        etude: t(24),
        etudeHref: z.url(),
        contact: t(40),
        contactHref: z.url(),
        fermer: t(24),
        fermerIcone: t(24),
        retour: t(40),
      }),
      erreur: z.object({
        titrePage: t(30),
        demoCourt: t(10),
        symbole: t(60),
        surtitre: t(20),
        titre: t(45),
        texte: t(160),
        chemin: t(20),
        retour: t(24),
        demo: t(28),
        ailleurs: t(30),
        liens: z.array(z.object({ titre: t(24), texte: t(70), href: t(30) })).length(4),
        projetEtude: t(30),
      }),
    })
    // Espaces insécables de la typographie française, appliqués à toute la copie (src/lib/typo.ts).
    .transform(typoProfonde),
});

// Pages légales (§3) : texte en Markdown, typographie du corps appliquée au rendu (typoHtml).
const legal = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/legal' }),
  schema: z
    .object({
      titre: t(60),
      description: t(155),
      avertissement: t(300).optional(),
      miseAJour: z.date(),
    })
    // typoProfonde ne traverse pas les Date : la date reste hors de la transformation.
    .transform(({ miseAJour, ...textes }) => ({ ...typoProfonde(textes), miseAJour })),
});

export const collections = { page, legal };
