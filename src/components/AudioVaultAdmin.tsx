import React, { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  KeyRound,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Sparkles,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  DEFAULT_STORE_SETTINGS,
  deleteAudioProductAndMedia,
  getProtectedAudioMedia,
  listAllAudiosAdmin,
  listAllPurchaseRequestsAdmin,
  listMembershipsAdmin,
  listUserEntitlementsAdmin,
  listUsersAdmin,
  resolvePurchaseRequestAdmin,
  saveAudioProductAndMedia,
  saveStoreSettings,
  seedStarterCatalog,
  setUserEntitlementAdmin,
  setUserMembershipAdmin,
  type AudioCategory,
  type AudioEntitlementRecord,
  type AudioProduct,
  type MembershipInterval,
  type MembershipPlan,
  type MembershipRecord,
  type MembershipStatus,
  type PurchaseRequestRecord,
  type StorePaywallSettings,
  type UserProfileRecord,
} from '../services/audioVaultService';

interface Props {
  storeSettings: StorePaywallSettings;
  onDataChanged: () => Promise<void>;
}

type AdminTab = 'audios' | 'requests' | 'members' | 'settings';

interface AudioFormDraft {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: AudioCategory;
  durationLabel: string;
  priceChf: string;
  includedInMembership: boolean;
  isFreePreview: boolean;
  previewAudioUrl: string;
  checkoutUrl: string;
  published: boolean;
  sortOrder: string;
  fullAudioUrl: string;
  notes: string;
}

const EMPTY_DRAFT: AudioFormDraft = {
  id: '',
  title: '',
  subtitle: '',
  description: '',
  category: 'hypnose',
  durationLabel: '15:00 Min.',
  priceChf: '19',
  includedInMembership: true,
  isFreePreview: false,
  previewAudioUrl: '',
  checkoutUrl: '',
  published: true,
  sortOrder: '10',
  fullAudioUrl: '',
  notes: '',
};

const CATEGORY_LABELS: Record<AudioCategory, string> = {
  hypnose: 'Hypnose',
  befehle: 'Befehle',
  rituale: 'Rituale',
  entspannung: 'Entspannung',
  sonstiges: 'Sonstiges',
};

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  bank_transfer: 'Überweisung',
  twint: 'TWINT',
  revolut: 'Revolut',
  paypal: 'PayPal',
};

export const AudioVaultAdmin: React.FC<Props> = ({ storeSettings, onDataChanged }) => {
  const [tab, setTab] = useState<AdminTab>('audios');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [audios, setAudios] = useState<AudioProduct[]>([]);
  const [requests, setRequests] = useState<PurchaseRequestRecord[]>([]);
  const [users, setUsers] = useState<UserProfileRecord[]>([]);
  const [memberships, setMemberships] = useState<Record<string, MembershipRecord>>({});

  const [editingDraft, setEditingDraft] = useState<AudioFormDraft | null>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [selectedUserEntitlements, setSelectedUserEntitlements] = useState<
    Record<string, AudioEntitlementRecord>
  >({});
  const [membershipDraft, setMembershipDraft] = useState<{
    plan: MembershipPlan;
    status: MembershipStatus;
    validUntil: string;
    note: string;
  }>({
    plan: 'monthly',
    status: 'active',
    validUntil: '',
    note: '',
  });

  const [settingsDraft, setSettingsDraft] = useState<StorePaywallSettings>(storeSettings);

  useEffect(() => {
    setSettingsDraft(storeSettings);
  }, [storeSettings]);

  const loadAdminData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [allAudios, allRequests, allUsers, allMemberships] = await Promise.all([
        listAllAudiosAdmin(),
        listAllPurchaseRequestsAdmin(),
        listUsersAdmin(),
        listMembershipsAdmin(),
      ]);
      setAudios(allAudios);
      setRequests(allRequests);
      setUsers(allUsers);
      const memMap: Record<string, MembershipRecord> = {};
      for (const m of allMemberships) {
        memMap[m.userId] = m;
      }
      setMemberships(memMap);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Admin-Daten konnten nicht geladen werden.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAdminData();
  }, []);

  const flashStatus = (msg: string) => {
    setStatusMsg(msg);
    setErrorMsg(null);
    window.setTimeout(() => {
      setStatusMsg((curr) => (curr === msg ? null : curr));
    }, 3500);
  };

  const handleOpenEditAudio = async (audio: AudioProduct) => {
    setBusy(true);
    setErrorMsg(null);
    try {
      const media = await getProtectedAudioMedia(audio.id);
      setEditingDraft({
        id: audio.id,
        title: audio.title,
        subtitle: audio.subtitle || '',
        description: audio.description || '',
        category: audio.category || 'hypnose',
        durationLabel: audio.durationLabel || '10:00 Min.',
        priceChf: String(audio.priceChf ?? 0),
        includedInMembership: Boolean(audio.includedInMembership),
        isFreePreview: Boolean(audio.isFreePreview),
        previewAudioUrl: audio.previewAudioUrl || '',
        checkoutUrl: audio.checkoutUrl || '',
        published: Boolean(audio.published),
        sortOrder: String(audio.sortOrder ?? 10),
        fullAudioUrl: media?.fullAudioUrl || '',
        notes: media?.notes || '',
      });
    } catch {
      setErrorMsg('Geschützte Mediendaten konnten nicht geladen werden.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveAudio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDraft) return;
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveAudioProductAndMedia({
        id: editingDraft.id || undefined,
        title: editingDraft.title,
        subtitle: editingDraft.subtitle,
        description: editingDraft.description,
        category: editingDraft.category,
        durationLabel: editingDraft.durationLabel,
        priceChf: Number.parseFloat(editingDraft.priceChf) || 0,
        includedInMembership: editingDraft.includedInMembership,
        isFreePreview: editingDraft.isFreePreview,
        previewAudioUrl: editingDraft.previewAudioUrl,
        checkoutUrl: editingDraft.checkoutUrl,
        published: editingDraft.published,
        sortOrder: Number.parseInt(editingDraft.sortOrder, 10) || 10,
        fullAudioUrl: editingDraft.fullAudioUrl,
        notes: editingDraft.notes,
      });
      setEditingDraft(null);
      await Promise.all([loadAdminData(), onDataChanged()]);
      flashStatus('Audio erfolgreich gespeichert.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Audio konnte nicht gespeichert werden.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAudio = async (audioId: string) => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await deleteAudioProductAndMedia(audioId);
      await Promise.all([loadAdminData(), onDataChanged()]);
      flashStatus('Audio gelöscht.');
    } catch {
      setErrorMsg('Audio konnte nicht gelöscht werden.');
    } finally {
      setBusy(false);
    }
  };

  const handleSeedStarter = async () => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await seedStarterCatalog();
      await Promise.all([loadAdminData(), onDataChanged()]);
      flashStatus('3 Beispiel-Audios und Abo-Einstellungen wurden angelegt.');
    } catch {
      setErrorMsg('Beispiel-Katalog konnte nicht erstellt werden.');
    } finally {
      setBusy(false);
    }
  };

  const handleSelectUser = async (u: UserProfileRecord) => {
    setSelectedUserId(u.uid);
    const currentMem = memberships[u.uid];
    setMembershipDraft({
      plan: currentMem?.plan || 'monthly',
      status: currentMem?.status || 'active',
      validUntil: currentMem?.validUntil || '',
      note: currentMem?.note || '',
    });
    setBusy(true);
    try {
      const ents = await listUserEntitlementsAdmin(u.uid);
      const map: Record<string, AudioEntitlementRecord> = {};
      for (const ent of ents) {
        map[ent.audioId] = ent;
      }
      setSelectedUserEntitlements(map);
    } catch {
      setErrorMsg('Einzel-Freischaltungen konnten nicht geladen werden.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveUserMembership = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId) return;
    const targetUser = users.find((u) => u.uid === selectedUserId);
    if (!targetUser) return;
    setBusy(true);
    try {
      await setUserMembershipAdmin({
        userId: targetUser.uid,
        email: targetUser.email,
        plan: membershipDraft.plan,
        status: membershipDraft.status,
        validUntil: membershipDraft.validUntil,
        note: membershipDraft.note,
      });
      await Promise.all([loadAdminData(), onDataChanged()]);
      flashStatus(`Mitgliedschaft für ${targetUser.email} aktualisiert.`);
    } catch {
      setErrorMsg('Mitgliedschaft konnte nicht gespeichert werden.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleEntitlement = async (audioId: string) => {
    if (!selectedUserId) return;
    const current = selectedUserEntitlements[audioId];
    const nextStatus = current?.status === 'active' ? 'revoked' : 'active';
    setBusy(true);
    try {
      await setUserEntitlementAdmin({
        userId: selectedUserId,
        audioId,
        status: nextStatus,
        grantType: current?.grantType || 'single_purchase',
        note: nextStatus === 'active' ? 'Manuell freigeschaltet' : 'Freischaltung entzogen',
      });
      const updated = await listUserEntitlementsAdmin(selectedUserId);
      const map: Record<string, AudioEntitlementRecord> = {};
      for (const ent of updated) {
        map[ent.audioId] = ent;
      }
      setSelectedUserEntitlements(map);
      await onDataChanged();
      flashStatus(
        nextStatus === 'active'
          ? 'Einzel-Audio freigeschaltet.'
          : 'Einzel-Audio-Freischaltung entzogen.'
      );
    } catch {
      setErrorMsg('Einzel-Freischaltung konnte nicht aktualisiert werden.');
    } finally {
      setBusy(false);
    }
  };

  const handleResolveRequest = async (
    req: PurchaseRequestRecord,
    decision: 'approved' | 'declined'
  ) => {
    setBusy(true);
    setErrorMsg(null);
    try {
      await resolvePurchaseRequestAdmin(req, decision);
      await Promise.all([loadAdminData(), onDataChanged()]);
      flashStatus(
        decision === 'approved'
          ? req.kind === 'custom_audio'
            ? `Anfrage für personalisiertes Audio von ${req.userEmail} als bestätigt markiert (Versand erfolgt direkt an den Kunden).`
            : `Anfrage von ${req.userEmail} bestätigt und Zugang sofort freigeschaltet.`
          : `Anfrage von ${req.userEmail} abgelehnt.`
      );
    } catch {
      setErrorMsg('Anfrage konnte nicht verarbeitet werden.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg(null);
    try {
      await saveStoreSettings({
        membershipTitle: settingsDraft.membershipTitle,
        membershipSubtitle: settingsDraft.membershipSubtitle,
        membershipPriceChf: Number(settingsDraft.membershipPriceChf) || 0,
        membershipInterval: settingsDraft.membershipInterval,
        membershipCheckoutUrl: settingsDraft.membershipCheckoutUrl,
        paymentNoteDe: settingsDraft.paymentNoteDe,
        paymentNoteEn: settingsDraft.paymentNoteEn,
      });
      await onDataChanged();
      flashStatus('Abo- & Zahlungseinstellungen gespeichert.');
    } catch {
      setErrorMsg('Einstellungen konnten nicht gespeichert werden.');
    } finally {
      setBusy(false);
    }
  };

  const pendingCount = requests.filter((r) => r.status === 'pending').length;
  const selectedUser = users.find((u) => u.uid === selectedUserId) || null;

  return (
    <div className="mt-10 bg-white border border-[#5B21B6]/25 rounded-sm overflow-hidden">
      <div className="px-6 py-4 bg-[#F4F1F8] border-b hairline flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.14em] text-[#5B21B6] font-medium">
            Admin-Verwaltung · Cat the Fairy
          </p>
          <h3 className="font-serif text-[22px] text-[#1D162B] mt-0.5">
            Audios, Einzelkäufe &amp; Mitgliedschaften verwalten
          </h3>
        </div>
        <button
          type="button"
          onClick={() => void loadAdminData()}
          disabled={loading || busy}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-white border hairline rounded-sm text-[#1D162B] hover:border-[#5B21B6] hover:text-[#5B21B6] transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          <span>Aktualisieren</span>
        </button>
      </div>

      <div className="px-6 border-b hairline flex flex-wrap gap-1 bg-[#FAF9FC]">
        {(
          [
            { id: 'audios', label: `Audios (${audios.length})`, icon: Sparkles },
            {
              id: 'requests',
              label:
                pendingCount > 0 ? `Anfragen (${pendingCount} offen)` : `Anfragen (${requests.length})`,
              icon: KeyRound,
            },
            { id: 'members', label: `Kunden & Zugänge (${users.length})`, icon: Users },
            { id: 'settings', label: 'Abo & Zahlung', icon: Settings },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-4 py-3 text-xs font-medium inline-flex items-center gap-2 border-b-2 transition-colors cursor-pointer ${
                active
                  ? 'border-[#5B21B6] text-[#5B21B6] bg-white'
                  : 'border-transparent text-[#584F68] hover:text-[#1D162B]'
              }`}
            >
              <Icon size={14} strokeWidth={1.7} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      <div className="p-6">
        {statusMsg && (
          <div className="mb-5 px-4 py-3 bg-[#F4F1F8] border border-[#5B21B6]/25 rounded-sm text-xs text-[#1D162B] flex items-center gap-2">
            <Check size={14} className="text-[#5B21B6] shrink-0" />
            <span>{statusMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div
            className="mb-5 px-4 py-3 bg-[#FEF2F2] border border-[#B91C1C]/25 rounded-sm text-xs text-[#991B1B]"
            role="alert"
          >
            {errorMsg}
          </div>
        )}

        {tab === 'audios' && (
          <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[#584F68]">
                Hinterlege hier deine Audio-Produkte. Die geschützte Vollversion-URL wird getrennt
                gespeichert und erst nach Freischaltung ausgeliefert.
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {audios.length === 0 && (
                  <button
                    type="button"
                    onClick={() => void handleSeedStarter()}
                    disabled={busy}
                    className="px-4 py-2 text-xs font-medium border border-[#9A6F28] text-[#9A6F28] bg-white rounded-sm hover:bg-[#9A6F28]/5 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    3 Beispiel-Audios anlegen
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setEditingDraft({ ...EMPTY_DRAFT })}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Plus size={14} />
                  <span>Neues Audio</span>
                </button>
              </div>
            </div>

            {editingDraft && (
              <form
                onSubmit={handleSaveAudio}
                className="p-5 bg-[#FAF9FC] border hairline-strong rounded-sm space-y-4"
              >
                <div className="flex items-center justify-between border-b hairline pb-3">
                  <h4 className="font-serif text-lg text-[#1D162B]">
                    {editingDraft.id ? `Audio bearbeiten (${editingDraft.id})` : 'Neues Audio anlegen'}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setEditingDraft(null)}
                    className="text-[#584F68] hover:text-[#1D162B] cursor-pointer"
                    aria-label="Schließen"
                  >
                    <X size={16} />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-medium text-[#1D162B]">Titel *</span>
                    <input
                      type="text"
                      required
                      maxLength={160}
                      value={editingDraft.title}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, title: e.target.value })
                      }
                      placeholder="z. B. Abendritual: Stille Hingabe"
                      className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-[#1D162B]">Untertitel</span>
                    <input
                      type="text"
                      maxLength={200}
                      value={editingDraft.subtitle}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, subtitle: e.target.value })
                      }
                      placeholder="Kurzer Rahmen oder Stimmung"
                      className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                    />
                  </label>

                  <label className="block md:col-span-2">
                    <span className="text-xs font-medium text-[#1D162B]">Beschreibung *</span>
                    <textarea
                      required
                      rows={3}
                      maxLength={2000}
                      value={editingDraft.description}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, description: e.target.value })
                      }
                      className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-[#1D162B]">Kategorie</span>
                    <select
                      value={editingDraft.category}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          category: e.target.value as AudioCategory,
                        })
                      }
                      className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                    >
                      {Object.entries(CATEGORY_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="grid grid-cols-3 gap-3">
                    <label className="block">
                      <span className="text-xs font-medium text-[#1D162B]">Dauer *</span>
                      <input
                        type="text"
                        required
                        maxLength={24}
                        value={editingDraft.durationLabel}
                        onChange={(e) =>
                          setEditingDraft({ ...editingDraft, durationLabel: e.target.value })
                        }
                        placeholder="15:00 Min."
                        className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-[#1D162B]">Preis (CHF)</span>
                      <input
                        type="number"
                        min={0}
                        max={5000}
                        step="0.5"
                        value={editingDraft.priceChf}
                        onChange={(e) =>
                          setEditingDraft({ ...editingDraft, priceChf: e.target.value })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-[#1D162B]">Reihenfolge</span>
                      <input
                        type="number"
                        min={0}
                        max={9999}
                        value={editingDraft.sortOrder}
                        onChange={(e) =>
                          setEditingDraft({ ...editingDraft, sortOrder: e.target.value })
                        }
                        className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                      />
                    </label>
                  </div>

                  <label className="block md:col-span-2">
                    <span className="text-xs font-medium text-[#1D162B]">
                      Geschützte Vollversion Audio-URL (MP3/M4A HTTPS-Link) *
                    </span>
                    <input
                      type="text"
                      required
                      maxLength={1500}
                      value={editingDraft.fullAudioUrl}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, fullAudioUrl: e.target.value })
                      }
                      placeholder="https://... (nur für Käufer & aktive Mitglieder sichtbar)"
                      className="mt-1 w-full px-3 py-2 text-sm font-mono bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-[#1D162B]">
                      Öffentliche Hörprobe-URL (optional)
                    </span>
                    <input
                      type="text"
                      maxLength={1000}
                      value={editingDraft.previewAudioUrl}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, previewAudioUrl: e.target.value })
                      }
                      placeholder="https://... (kurzer Teaser)"
                      className="mt-1 w-full px-3 py-2 text-sm font-mono bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                    />
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-[#1D162B]">
                      Direkter Zahlungslink (z. B. Revolut.me / PayPal.me, optional)
                    </span>
                    <input
                      type="text"
                      maxLength={1000}
                      value={editingDraft.checkoutUrl}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, checkoutUrl: e.target.value })
                      }
                      placeholder="https://revolut.me/... oder https://paypal.me/..."
                      className="mt-1 w-full px-3 py-2 text-sm font-mono bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                    />
                  </label>

                  <label className="block md:col-span-2">
                    <span className="text-xs font-medium text-[#1D162B]">
                      Persönliche Hör-Hinweise (nur für freigeschaltete Hörer sichtbar)
                    </span>
                    <textarea
                      rows={2}
                      maxLength={1500}
                      value={editingDraft.notes}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, notes: e.target.value })
                      }
                      placeholder="z. B. Mit Kopfhörern in Ruhe anhören..."
                      className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm focus:outline-none focus:border-[#5B21B6]"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap gap-6 pt-1 text-xs text-[#1D162B]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingDraft.includedInMembership}
                      onChange={(e) =>
                        setEditingDraft({
                          ...editingDraft,
                          includedInMembership: e.target.checked,
                        })
                      }
                      className="accent-[#5B21B6]"
                    />
                    <span>Im Abo / in Mitgliedschaft enthalten</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingDraft.isFreePreview}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, isFreePreview: e.target.checked })
                      }
                      className="accent-[#5B21B6]"
                    />
                    <span>Kostenlos ohne Kauf abspielbar</span>
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingDraft.published}
                      onChange={(e) =>
                        setEditingDraft({ ...editingDraft, published: e.target.checked })
                      }
                      className="accent-[#5B21B6]"
                    />
                    <span>Auf Website sichtbar (veröffentlicht)</span>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2 border-t hairline">
                  <button
                    type="button"
                    onClick={() => setEditingDraft(null)}
                    className="px-4 py-2 text-xs font-medium text-[#584F68] hover:text-[#1D162B] cursor-pointer"
                  >
                    Abbrechen
                  </button>
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer disabled:opacity-50"
                  >
                    <Save size={13} />
                    <span>Speichern</span>
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-[#1D162B]/10 border-t border-b hairline">
              {audios.length === 0 ? (
                <p className="py-8 text-sm text-[#79708A] text-center">
                  Noch keine Audios in der Datenbank. Klicke oben auf „3 Beispiel-Audios anlegen“
                  oder „Neues Audio“.
                </p>
              ) : (
                audios.map((audio) => (
                  <div
                    key={audio.id}
                    className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono text-[#79708A]">
                        <span>{CATEGORY_LABELS[audio.category] || audio.category}</span>
                        <span>·</span>
                        <span>{audio.durationLabel}</span>
                        <span>·</span>
                        <span className="text-[#1D162B] font-medium">
                          {audio.isFreePreview ? 'Gratis' : `CHF ${audio.priceChf}`}
                        </span>
                        {audio.includedInMembership && (
                          <>
                            <span>·</span>
                            <span className="text-[#9A6F28]">Im Abo</span>
                          </>
                        )}
                        {!audio.published && (
                          <>
                            <span>·</span>
                            <span className="text-[#B91C1C]">Entwurf</span>
                          </>
                        )}
                      </div>
                      <p className="font-serif text-lg text-[#1D162B] truncate mt-0.5">
                        {audio.title}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleOpenEditAudio(audio)}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs border hairline rounded-sm text-[#1D162B] hover:border-[#5B21B6] hover:text-[#5B21B6] cursor-pointer"
                      >
                        <Edit3 size={12} />
                        <span>Bearbeiten</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDeleteAudio(audio.id)}
                        disabled={busy}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs border hairline rounded-sm text-[#79708A] hover:border-[#B91C1C] hover:text-[#B91C1C] cursor-pointer"
                        aria-label="Audio löschen"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {tab === 'requests' && (
          <div className="space-y-4">
            <p className="text-sm text-[#584F68]">
              Hier erscheinen alle Kauf- und Abo-Freischaltungsanfragen eingeloggter Kunden. Mit
              einem Klick auf „Freischalten“ wird der Zugang sofort aktiviert.
            </p>
            {requests.length === 0 ? (
              <p className="py-8 text-sm text-[#79708A] text-center border-t border-b hairline">
                Aktuell liegen keine Kauf- oder Abo-Anfragen vor.
              </p>
            ) : (
              <div className="divide-y divide-[#1D162B]/10 border-t border-b hairline">
                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono">
                        <span
                          className={
                            req.status === 'pending'
                              ? 'text-[#9A6F28] font-medium'
                              : req.status === 'approved'
                                ? 'text-[#5B21B6] font-medium'
                                : 'text-[#79708A]'
                          }
                        >
                          {req.status === 'pending'
                            ? 'OFFEN'
                            : req.status === 'approved'
                              ? 'FREIGESCHALTET'
                              : 'ABGELEHNT'}
                        </span>
                        <span className="text-[#79708A]">·</span>
                        <span className="text-[#1D162B]">
                          {req.kind === 'membership'
                            ? 'Abo / Mitgliedschaft'
                            : req.kind === 'custom_audio'
                              ? 'Personalisiertes Audio'
                              : 'Einzelkauf'}
                        </span>
                        <span className="text-[#79708A]">·</span>
                        <span className="text-[#1D162B]">CHF {req.amountChf}</span>
                        <span className="text-[#79708A]">·</span>
                        <span className="text-[#584F68]">
                          {PAYMENT_METHOD_LABELS[req.paymentMethod] || req.paymentMethod}
                        </span>
                      </div>
                      <p className="font-serif text-lg text-[#1D162B]">{req.itemTitle}</p>
                      <p className="text-xs text-[#584F68]">
                        {req.userName ? `${req.userName} · ` : ''}
                        {req.userEmail}
                      </p>
                      {req.message && (
                        <p className="text-xs text-[#3F374E] bg-[#FAF9FC] border hairline px-3 py-2 rounded-sm mt-1">
                          „{req.message}“
                        </p>
                      )}
                    </div>

                    {req.status === 'pending' && (
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => void handleResolveRequest(req, 'approved')}
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <Check size={13} />
                          <span>
                            {req.kind === 'custom_audio' ? 'Bestätigen' : 'Freischalten'}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleResolveRequest(req, 'declined')}
                          disabled={busy}
                          className="px-3.5 py-2 text-xs font-medium border hairline rounded-sm text-[#584F68] hover:border-[#B91C1C] hover:text-[#B91C1C] cursor-pointer disabled:opacity-50"
                        >
                          Ablehnen
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'members' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 border hairline rounded-sm divide-y divide-[#1D162B]/10">
              <div className="px-4 py-2.5 bg-[#FAF9FC] text-[11px] uppercase tracking-[0.12em] text-[#584F68] font-medium">
                Registrierte Konten ({users.length})
              </div>
              {users.length === 0 ? (
                <p className="p-4 text-xs text-[#79708A]">
                  Noch keine Kundenkonten registriert.
                </p>
              ) : (
                users.map((u) => {
                  const mem = memberships[u.uid];
                  const isActiveMem = mem?.status === 'active';
                  const isSelected = selectedUserId === u.uid;
                  return (
                    <button
                      key={u.uid}
                      type="button"
                      onClick={() => void handleSelectUser(u)}
                      className={`w-full text-left px-4 py-3 transition-colors cursor-pointer ${
                        isSelected ? 'bg-[#F4F1F8]' : 'hover:bg-[#FAF9FC]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[#1D162B] truncate">
                          {u.displayName || u.email}
                        </span>
                        {isActiveMem && (
                          <span className="text-[10px] font-mono uppercase tracking-[0.08em] text-[#9A6F28] shrink-0">
                            Abo aktiv
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#79708A] truncate mt-0.5">{u.email}</p>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-7">
              {!selectedUser ? (
                <div className="p-8 border hairline rounded-sm bg-[#FAF9FC] text-center text-sm text-[#79708A]">
                  Wähle links ein Kundenkonto aus, um Mitgliedschaft (Abo) oder einzelne Audios
                  freizuschalten oder zu entziehen.
                </div>
              ) : (
                <div className="space-y-6">
                  <form
                    onSubmit={handleSaveUserMembership}
                    className="p-5 border hairline rounded-sm bg-[#FAF9FC] space-y-4"
                  >
                    <div>
                      <p className="text-[11px] uppercase tracking-[0.12em] text-[#5B21B6] font-medium">
                        Abo-Mitgliedschaft verwalten
                      </p>
                      <p className="text-sm font-medium text-[#1D162B] mt-0.5">
                        {selectedUser.displayName ? `${selectedUser.displayName} · ` : ''}
                        {selectedUser.email}
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <label className="block">
                        <span className="text-xs text-[#584F68]">Status</span>
                        <select
                          value={membershipDraft.status}
                          onChange={(e) =>
                            setMembershipDraft({
                              ...membershipDraft,
                              status: e.target.value as MembershipStatus,
                            })
                          }
                          className="mt-1 w-full px-3 py-2 text-xs bg-white border hairline rounded-sm"
                        >
                          <option value="active">Aktiv (Vollzugang)</option>
                          <option value="paused">Pausiert</option>
                          <option value="cancelled">Gekündigt</option>
                          <option value="expired">Abgelaufen</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-xs text-[#584F68]">Plan</span>
                        <select
                          value={membershipDraft.plan}
                          onChange={(e) =>
                            setMembershipDraft({
                              ...membershipDraft,
                              plan: e.target.value as MembershipPlan,
                            })
                          }
                          className="mt-1 w-full px-3 py-2 text-xs bg-white border hairline rounded-sm"
                        >
                          <option value="monthly">Monatlich</option>
                          <option value="quarterly">Quartal</option>
                          <option value="yearly">Jährlich</option>
                          <option value="vip">VIP / Coaching</option>
                        </select>
                      </label>

                      <label className="block">
                        <span className="text-xs text-[#584F68]">Gültig bis (optional)</span>
                        <input
                          type="date"
                          value={membershipDraft.validUntil}
                          onChange={(e) =>
                            setMembershipDraft({ ...membershipDraft, validUntil: e.target.value })
                          }
                          className="mt-1 w-full px-3 py-2 text-xs bg-white border hairline rounded-sm"
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="text-xs text-[#584F68]">Interne Notiz</span>
                      <input
                        type="text"
                        maxLength={400}
                        value={membershipDraft.note}
                        onChange={(e) =>
                          setMembershipDraft({ ...membershipDraft, note: e.target.value })
                        }
                        placeholder="z. B. TWINT bezahlt am ..."
                        className="mt-1 w-full px-3 py-2 text-xs bg-white border hairline rounded-sm"
                      />
                    </label>

                    <button
                      type="submit"
                      disabled={busy}
                      className="px-4 py-2 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer disabled:opacity-50"
                    >
                      Abo-Status speichern
                    </button>
                  </form>

                  <div className="p-5 border hairline rounded-sm bg-white space-y-3">
                    <p className="text-[11px] uppercase tracking-[0.12em] text-[#5B21B6] font-medium">
                      Einzel-Audio-Freischaltungen
                    </p>
                    {audios.filter((a) => !a.isFreePreview).length === 0 ? (
                      <p className="text-xs text-[#79708A]">
                        Keine kostenpflichtigen Audios vorhanden.
                      </p>
                    ) : (
                      <div className="divide-y divide-[#1D162B]/10">
                        {audios
                          .filter((a) => !a.isFreePreview)
                          .map((audio) => {
                            const ent = selectedUserEntitlements[audio.id];
                            const unlocked = ent?.status === 'active';
                            return (
                              <div
                                key={audio.id}
                                className="py-2.5 flex items-center justify-between gap-3"
                              >
                                <div className="min-w-0">
                                  <p className="text-sm text-[#1D162B] truncate">{audio.title}</p>
                                  <p className="text-[11px] font-mono text-[#79708A]">
                                    CHF {audio.priceChf}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleToggleEntitlement(audio.id)}
                                  disabled={busy}
                                  className={`px-3 py-1.5 text-xs font-medium rounded-sm border transition-colors cursor-pointer shrink-0 ${
                                    unlocked
                                      ? 'bg-[#5B21B6] text-white border-[#5B21B6] hover:bg-[#4C1D95]'
                                      : 'bg-white text-[#1D162B] hairline hover:border-[#5B21B6]'
                                  }`}
                                >
                                  {unlocked ? 'Freigeschaltet (entziehen)' : 'Freischalten'}
                                </button>
                              </div>
                            );
                          })}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {tab === 'settings' && (
          <form onSubmit={handleSaveSettings} className="space-y-4 max-w-[740px]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="block md:col-span-2">
                <span className="text-xs font-medium text-[#1D162B]">Abo-Titel *</span>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={settingsDraft.membershipTitle}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, membershipTitle: e.target.value })
                  }
                  className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm"
                />
              </label>

              <label className="block md:col-span-2">
                <span className="text-xs font-medium text-[#1D162B]">Abo-Beschreibung</span>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={settingsDraft.membershipSubtitle}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, membershipSubtitle: e.target.value })
                  }
                  className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#1D162B]">Abo-Preis (CHF)</span>
                <input
                  type="number"
                  min={0}
                  max={5000}
                  step="0.5"
                  value={settingsDraft.membershipPriceChf}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      membershipPriceChf: Number.parseFloat(e.target.value) || 0,
                    })
                  }
                  className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm"
                />
              </label>

              <label className="block">
                <span className="text-xs font-medium text-[#1D162B]">Abrechnungsintervall</span>
                <select
                  value={settingsDraft.membershipInterval}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      membershipInterval: e.target.value as MembershipInterval,
                    })
                  }
                  className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm"
                >
                  <option value="monthly">Monatlich</option>
                  <option value="quarterly">Vierteljährlich</option>
                  <option value="yearly">Jährlich</option>
                </select>
              </label>

              <label className="block md:col-span-2">
                <span className="text-xs font-medium text-[#1D162B]">
                  Abo-Zahlungslink (z. B. Revolut.me / PayPal.me, optional)
                </span>
                <input
                  type="text"
                  maxLength={1000}
                  value={settingsDraft.membershipCheckoutUrl}
                  onChange={(e) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      membershipCheckoutUrl: e.target.value,
                    })
                  }
                  placeholder="https://revolut.me/... oder https://paypal.me/..."
                  className="mt-1 w-full px-3 py-2 text-sm font-mono bg-white border hairline rounded-sm"
                />
              </label>

              <label className="block md:col-span-2">
                <span className="text-xs font-medium text-[#1D162B]">
                  Zahlungshinweis (Deutsch — Überweisung, TWINT, Revolut, PayPal)
                </span>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={settingsDraft.paymentNoteDe}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, paymentNoteDe: e.target.value })
                  }
                  className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm"
                />
              </label>

              <label className="block md:col-span-2">
                <span className="text-xs font-medium text-[#1D162B]">
                  Zahlungshinweis (Englisch)
                </span>
                <textarea
                  rows={2}
                  maxLength={1000}
                  value={settingsDraft.paymentNoteEn}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, paymentNoteEn: e.target.value })
                  }
                  className="mt-1 w-full px-3 py-2 text-sm bg-white border hairline rounded-sm"
                />
              </label>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium bg-[#5B21B6] text-white rounded-sm hover:bg-[#4C1D95] transition-colors cursor-pointer disabled:opacity-50"
              >
                <Save size={13} />
                <span>Einstellungen speichern</span>
              </button>
              <button
                type="button"
                onClick={() => setSettingsDraft(DEFAULT_STORE_SETTINGS)}
                className="text-xs text-[#79708A] hover:text-[#1D162B] cursor-pointer"
              >
                Standardwerte laden
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
