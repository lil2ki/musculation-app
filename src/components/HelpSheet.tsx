import BottomSheet from './BottomSheet'

export default function HelpSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const terms: [string, string][] = [
    ['Série (set)', "Un bloc de répétitions effectué d'un coup avant de te reposer."],
    ['Répétition (rep)', "Un mouvement complet de l'exercice, de la position de départ jusqu'au retour."],
    ['RIR — Répétitions en Réserve', "Combien de répétitions tu aurais encore pu faire avant l'échec. RIR 2 = tu aurais pu faire 2 reps de plus. RIR 0 = échec total."],
    ['RPE — indice de difficulté perçue', "Note de 6 à 10 sur la difficulté ressentie de la série. RPE 10 = effort maximal, RPE 7 ≈ encore 3 reps en réserve."],
    ['Volume', "Poids × répétitions, additionné sur toutes les séries terminées."],
    ['1RM estimé', "Charge maximale théorique que tu pourrais soulever une seule fois (formule d'Epley)."],
    ['PR — record personnel', "Ta meilleure performance estimée sur un exercice, mise à jour automatiquement."],
    ['Force Index', "Score qui additionne ton 1RM estimé sur plusieurs mouvements clés pour suivre ta force globale."],
  ]
  const tabs: [string, string][] = [
    ['Accueil', "Vue d'ensemble : poids, objectif, semaine en cours, prochaine séance, records."],
    ['Programme', "« Mon programme » pour tes jours (modifiables), « Bibliothèque » pour parcourir tous les exercices et vidéos partagées."],
    ['Footing', "Enregistre tes sorties course ou marche : distance, temps, calories."],
    ['Historique', "Toutes tes séances passées, détail série par série."],
    ['Stats', "Courbes de poids, volume, force, composition corporelle."],
    ['Calendrier', "Vue mensuelle de tes séances."],
  ]
  return (
    <BottomSheet open={open} onClose={onClose} title="Aide & lexique">
      <div className="space-y-6 pb-6">
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">Comment ça marche</h3>
          <div className="space-y-2.5">
            {tabs.map(([t, d]) => (
              <div key={t} className="text-sm"><span className="font-semibold text-white">{t}. </span><span className="text-neutral-400">{d}</span></div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">Lexique</h3>
          <div className="space-y-3">
            {terms.map(([t, d]) => (
              <div key={t} className="border-b border-neutral-800 pb-3 text-sm">
                <div className="font-semibold text-white">{t}</div>
                <div className="mt-0.5 leading-relaxed text-neutral-400">{d}</div>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-neutral-500">Comptes & partage</h3>
          <p className="text-sm leading-relaxed text-neutral-400">
            Tes séances, poids, records et programme restent privés, visibles uniquement par toi. Les exercices
            personnalisés que tu crées et les vidéos que tu ajoutes sont partagés avec toutes les personnes qui
            utilisent cette app.
          </p>
        </div>
      </div>
    </BottomSheet>
  )
}
