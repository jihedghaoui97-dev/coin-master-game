import { Hammer, Shield, Swords, UserPlus, Users, Check, History } from 'lucide-react';
import { GameState } from '../types/game';
import { VILLAGES, formatNum } from '../data/gameData';

interface SocialViewProps {
  state: GameState;
  onAttackPlayer: (playerId: string, revengeEventId?: string) => void;
  onRaidPlayer: (playerId: string) => void;
  onToggleFriend: (playerId: string) => void;
}

function RaidBagIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="8" width="18" height="12" rx="2" />
      <path d="M3 13h18" />
      <path d="M8 8V6a4 4 0 0 1 8 0v2" />
      <circle cx="12" cy="13" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function SocialView({
  state,
  onAttackPlayer,
  onRaidPlayer,
  onToggleFriend,
}: SocialViewProps) {
  const isAr = state.language === 'ar';

  return (
    <div className="mx-auto max-w-7xl px-3 pt-4 pb-24 sm:px-5 lg:pb-10">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Players & Friends List */}
        <section className="lg:col-span-7 space-y-3.5">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="flex items-center gap-2 text-xl sm:text-2xl font-black text-amber-200">
                <Users className="h-6 w-6 text-amber-300" />
                <span>{isAr ? 'اللاعبون والأصحاب' : 'Joueurs & Amis'}</span>
              </h2>
              <p className="text-xs font-semibold text-purple-200">
                {isAr
                  ? 'لاعبون تجريبيون في النسخة الأولى · البنية واجدة تتربط بعد بـ Firebase للحسابات الحقيقية.'
                  : 'Joueurs fictifs pour la v1 · architecture prête pour Firebase.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {state.mockPlayers.map((player) => {
              const vName = VILLAGES[player.villageIndex % VILLAGES.length].name;
              return (
                <div
                  key={player.id}
                  className="flex flex-col gap-3 rounded-2xl border border-purple-600/45 bg-[#200a3f]/92 p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-700 to-amber-600/60 text-2xl border border-amber-400/40">
                      {player.avatarEmoji}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate text-base font-black text-white">{player.name}</h3>
                        <span className="text-xs font-semibold text-purple-300 truncate">{player.handle}</span>
                      </div>
                      <div className="mt-0.5 flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs font-bold text-amber-200">
                        <span className="truncate">{isAr ? vName.ar : vName.fr}</span>
                        <span aria-hidden="true" className="text-purple-500">·</span>
                        <span className="font-num">{formatNum(player.coins)} {isAr ? 'ذهب' : 'Or'}</span>
                        <span aria-hidden="true" className="text-purple-500">·</span>
                        <span className="inline-flex items-center gap-1 text-sky-300 font-num">
                          <Shield className="h-3.5 w-3.5" />
                          {player.shields}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => onAttackPlayer(player.id)}
                      className="btn-gold flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-black"
                    >
                      <Hammer className="h-4 w-4" />
                      <span>{isAr ? 'هجوم' : 'Attaquer'}</span>
                    </button>
                    <button
                      onClick={() => onRaidPlayer(player.id)}
                      className="btn-purple flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-black"
                    >
                      <RaidBagIcon className="h-4 w-4" />
                      <span>{isAr ? 'سرقة' : 'Voler'}</span>
                    </button>
                    <button
                      onClick={() => onToggleFriend(player.id)}
                      className={`flex min-h-[44px] items-center gap-1 rounded-xl border px-3 text-xs font-bold transition-colors ${
                        player.isFriend
                          ? 'border-emerald-400/50 bg-emerald-950/40 text-emerald-300'
                          : 'border-purple-600 bg-purple-950/70 text-purple-200 hover:border-amber-400'
                      }`}
                      title={player.isFriend ? (isAr ? 'صديق' : 'Ami') : (isAr ? 'زيد كصديق' : 'Ajouter')}
                    >
                      {player.isFriend ? <Check className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Revenge & Activity Log */}
        <section className="lg:col-span-5">
          <div className="gold-frame rounded-3xl bg-[#1d0839]/92 p-4 sm:p-5">
            <div className="mb-4 flex items-center gap-2">
              <History className="h-5 w-5 text-orange-300" />
              <h2 className="text-lg font-black text-amber-200">
                {isAr ? 'سجل الهجوم والانتقام' : 'Journal & Vengeances'}
              </h2>
            </div>

            {state.activityLog.length === 0 ? (
              <p className="py-8 text-center text-sm font-semibold text-purple-300">
                {isAr ? 'ما فما حتى حدث توّة.' : 'Aucune activité pour le moment.'}
              </p>
            ) : (
              <div className="space-y-2.5 max-h-[540px] overflow-y-auto pe-1">
                {state.activityLog.map((evt) => {
                  const canRev = evt.canRevenge && !evt.revenged && Boolean(evt.actorId);
                  return (
                    <div
                      key={evt.id}
                      className={`flex flex-col gap-2 rounded-2xl border p-3.5 ${
                        canRev
                          ? 'border-orange-400/55 bg-orange-950/35'
                          : 'border-purple-800/70 bg-purple-950/55'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 text-xs sm:text-sm font-bold text-white">
                          {evt.type === 'incoming_attack' && (
                            <span>
                              {isAr
                                ? `${evt.actorName} هاجم قريتك وخذى ${formatNum(evt.amountCoins ?? 0)} ذهب!`
                                : `${evt.actorName} vous a attaqué (-${formatNum(evt.amountCoins ?? 0)} or)`}
                            </span>
                          )}
                          {evt.type === 'blocked_attack' && (
                            <span className="text-sky-200">
                              {isAr
                                ? `درعك صدّ هجوم ${evt.actorName}!`
                                : `Bouclier bloqué contre ${evt.actorName} !`}
                            </span>
                          )}
                          {evt.type === 'incoming_raid' && (
                            <span>
                              {isAr
                                ? `${evt.actorName} سرق ${formatNum(evt.amountCoins ?? 0)} من كنزك!`
                                : `${evt.actorName} a volé ${formatNum(evt.amountCoins ?? 0)} or`}
                            </span>
                          )}
                          {evt.type === 'outgoing_attack' && (
                            <span className="text-amber-200">
                              {isAr
                                ? `هاجمت ${evt.actorName} وربحت ${formatNum(evt.amountCoins ?? 0)} ذهب!`
                                : `Attaque réussie sur ${evt.actorName} (+${formatNum(evt.amountCoins ?? 0)})`}
                            </span>
                          )}
                          {evt.type === 'outgoing_raid' && (
                            <span className="text-amber-200">
                              {isAr
                                ? `سرقت ${formatNum(evt.amountCoins ?? 0)} ذهب من ${evt.actorName}!`
                                : `Vol réussi sur ${evt.actorName} (+${formatNum(evt.amountCoins ?? 0)})`}
                            </span>
                          )}
                          {evt.type === 'trade' && (
                            <span className="text-emerald-200">
                              {isAr
                                ? `بدّلت بطاقة فضية مع ${evt.actorName}.`
                                : `Échange carte argent avec ${evt.actorName}.`}
                            </span>
                          )}
                          {evt.type === 'gold_gift' && (
                            <span className="text-amber-300">
                              {isAr
                                ? `فتحت بطاقة ذهبية: ${evt.cardName?.ar ?? ''}!`
                                : `Carte or ouverte : ${evt.cardName?.fr ?? ''} !`}
                            </span>
                          )}
                          {evt.type === 'code_redeem' && (
                            <span className="text-emerald-300">
                              {isAr ? `فعّلت كود سري بنجاح!` : `Code secret validé !`}
                            </span>
                          )}
                        </div>

                        {canRev && evt.actorId && (
                          <button
                            onClick={() => onAttackPlayer(evt.actorId!, evt.id)}
                            className="btn-gold flex min-h-[38px] items-center gap-1 rounded-xl px-3 text-xs font-black shrink-0"
                          >
                            <Swords className="h-3.5 w-3.5" />
                            <span>{isAr ? 'انتقم' : 'Venger'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
