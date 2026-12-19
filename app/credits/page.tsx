import { USE_MOCKS } from "@/lib/mocks";
import CreditsBalance from "./_components/CreditsBalance";

const README_URL = "https://github.com/Maelys-B/MatchPoint#3-lancement";

const COSTS = [
    { label: "Stats par surface", detail: "Par joueur et par saison, sur la fiche joueur et le face-à-face", credits: 3 },
    { label: "Bilan du face-à-face", detail: "Par duel", credits: 3 },
    { label: "Consultation du solde", detail: "Bouton de cette page", credits: 1 },
];

export default function CreditsPage() {
    const hasKey = Boolean(process.env.ACES_API_KEY);

    return (
        <section className="page-container flex flex-col gap-16 pt-6 pb-16 md:pt-10 md:pb-24">
            <div className="mx-auto flex w-full max-w-200 flex-col gap-8 md:gap-10">
                <header className="flex flex-col gap-4">
                    <p className="text-[11px] text-brand-deep uppercase">Projet / Crédits API</p>
                    <h1 className="font-display text-[44px] leading-[1.05] font-bold text-ink md:text-[64px]">
                        Le jeu,
                        <br />
                        sans surprise.
                    </h1>
                    <p className="text-[15px] text-muted">Consultez le solde de votre clé AcesAPI et ce que coûte chaque appel.</p>
                </header>

                {USE_MOCKS ? (
                    <div role="status" className="flex flex-col gap-2 rounded-2xl bg-brand-soft p-6 md:p-8">
                        <h2 className="font-display text-lg font-bold text-brand-deep">Mode données simulées : aucun crédit consommé</h2>
                        <p className="text-[13px] text-muted">Le site lit les fichiers de data/mocks/, aucun appel AcesAPI n&apos;est fait.</p>
                    </div>
                ) : !hasKey ? (
                    <div role="status" className="flex flex-col items-start gap-3 rounded-2xl bg-white p-6 md:p-8">
                        <h2 className="font-display text-lg font-bold text-ink">Aucune clé configurée</h2>
                        <p className="text-[13px] text-muted">Ajoutez votre clé AcesAPI dans .env.local pour utiliser les données API.</p>
                        <a href={README_URL} className="text-[13px] text-brand-deep hover:underline">
                            Consulter le README ↗
                        </a>
                    </div>
                ) : (
                    <section aria-labelledby="balance-title" className="flex flex-col gap-5 rounded-2xl bg-white p-6 md:p-8">
                        <h2 id="balance-title" className="text-[11px] text-brand-deep uppercase">
                            Solde de la clé
                        </h2>
                        <CreditsBalance />
                        <p className="text-[11px] text-muted">
                            Solde réel renvoyé par AcesAPI. Le compte gratuit remonte à 500 crédits chaque mois, environ 3 jours après la date
                            anniversaire de l&apos;inscription.
                        </p>
                    </section>
                )}

                <section aria-labelledby="costs-title" className="flex flex-col gap-5 rounded-2xl bg-white p-6 md:p-8">
                    <h2 id="costs-title" className="font-display text-2xl font-bold text-ink md:text-[28px]">
                        Chaque appel compte.
                    </h2>
                    <dl className="flex flex-col gap-4">
                        {COSTS.map((cost) => (
                            <div key={cost.label} className="flex items-start justify-between gap-4">
                                <dt className="flex flex-col gap-0.5">
                                    <span className="text-[15px] text-ink">{cost.label}</span>
                                    <span className="text-[11px] text-muted">{cost.detail}</span>
                                </dt>
                                <dd className="shrink-0 font-display text-[15px] font-bold text-brand-deep">
                                    {cost.credits} {cost.credits > 1 ? "crédits" : "crédit"}
                                </dd>
                            </div>
                        ))}
                    </dl>
                    <p className="flex flex-col gap-1 text-[13px] text-brand-deep">
                        <span>Une fiche joueur : 3 crédits à la première ouverture des surfaces</span>
                        <span>Un nouveau face-à-face : 9 crédits (bilan + surfaces des deux joueurs)</span>
                    </p>
                    <p className="text-[13px] text-muted">
                        Une réponse vide n&apos;est pas facturée, et une donnée déjà en cache ne coûte rien. Tout le reste du site vient d&apos;ESPN,
                        gratuitement.
                    </p>
                </section>
            </div>
        </section>
    );
}
