import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { SITE_ASSETS } from '../data/content';

export type AudioCategory = 'hypnose' | 'befehle' | 'rituale' | 'entspannung' | 'sonstiges';
export type MembershipInterval = 'monthly' | 'quarterly' | 'yearly';
export type MembershipPlan = 'monthly' | 'quarterly' | 'yearly' | 'vip';
export type MembershipStatus = 'active' | 'paused' | 'cancelled' | 'expired';
export type EntitlementStatus = 'active' | 'revoked';
export type EntitlementGrantType = 'single_purchase' | 'gift' | 'coaching_bonus';
export type PaymentMethod = 'twint' | 'bank_transfer' | 'revolut' | 'paypal';
export type PurchaseRequestStatus = 'pending' | 'approved' | 'declined';

export interface AudioProduct {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  category: AudioCategory;
  durationLabel: string;
  priceChf: number;
  includedInMembership: boolean;
  isFreePreview: boolean;
  previewAudioUrl: string;
  checkoutUrl: string;
  published: boolean;
  sortOrder: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AudioPrivateMedia {
  audioId: string;
  fullAudioUrl: string;
  notes: string;
  updatedAt?: Timestamp | null;
}

export interface StorePaywallSettings {
  membershipTitle: string;
  membershipSubtitle: string;
  membershipPriceChf: number;
  membershipInterval: MembershipInterval;
  membershipCheckoutUrl: string;
  paymentNoteDe: string;
  paymentNoteEn: string;
  updatedAt?: Timestamp | null;
}

export interface UserProfileRecord {
  uid: string;
  email: string;
  displayName: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface MembershipRecord {
  userId: string;
  email: string;
  plan: MembershipPlan;
  status: MembershipStatus;
  validUntil: string;
  note: string;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface AudioEntitlementRecord {
  userId: string;
  audioId: string;
  status: EntitlementStatus;
  grantType: EntitlementGrantType;
  note: string;
  grantedAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PurchaseRequestRecord {
  id: string;
  userId: string;
  userEmail: string;
  userName: string;
  kind: 'single_audio' | 'membership' | 'custom_audio';
  audioId: string;
  itemTitle: string;
  amountChf: number;
  paymentMethod: PaymentMethod;
  message: string;
  status: PurchaseRequestStatus;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface CustomAudioTier {
  id: string;
  minutes: number;
  priceChf: number;
  labelDe: string;
  labelEn: string;
}

export const CUSTOM_AUDIO_TIERS: CustomAudioTier[] = [
  { id: 'custom-15', minutes: 15, priceChf: 150, labelDe: '15 Minuten', labelEn: '15 Minutes' },
  { id: 'custom-30', minutes: 30, priceChf: 230, labelDe: '30 Minuten', labelEn: '30 Minutes' },
  { id: 'custom-45', minutes: 45, priceChf: 390, labelDe: '45 Minuten', labelEn: '45 Minutes' },
  { id: 'custom-60', minutes: 60, priceChf: 550, labelDe: '60 Minuten', labelEn: '60 Minutes' },
];

export const DEFAULT_STORE_SETTINGS: StorePaywallSettings = {
  membershipTitle: 'FairyRule Audio-Mitgliedschaft',
  membershipSubtitle:
    'Unbegrenzter Zugang zu allen enthaltenen Hypnose-, Befehls- und Ritual-Audios im geschützten Mitgliederbereich.',
  membershipPriceChf: 40,
  membershipInterval: 'monthly',
  membershipCheckoutUrl: '',
  paymentNoteDe:
    'Zahlung per Überweisung, TWINT, Revolut oder PayPal (keine Kartenzahlung). Nach Zahlungseingang schalte ich deinen Zugang persönlich frei.',
  paymentNoteEn:
    'Payment via bank transfer, TWINT, Revolut, or PayPal (no card payments). Once received, I unlock your account personally.',
};

const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;
const VALID_DATE_REGEX = /^(|[0-9]{4}-[0-9]{2}-[0-9]{2})$/;

export function slugifyAudioId(input: string): string {
  const cleaned = input
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);
  return cleaned || `audio-${Date.now()}`;
}

export function sanitizeExternalUrl(raw: string, maxLen = 1000): string {
  const trimmed = raw.trim().slice(0, maxLen);
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, maxLen);
    }
  } catch {
    return '';
  }
  return '';
}

function clampPrice(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(0, Math.min(5000, Math.round(val * 100) / 100));
}

function clampSortOrder(val: number): number {
  if (!Number.isFinite(val)) return 10;
  return Math.max(0, Math.min(9999, Math.floor(val)));
}

export async function getStoreSettings(): Promise<StorePaywallSettings> {
  const path = 'storeSettings/paywall';
  try {
    const snap = await getDoc(doc(db, 'storeSettings', 'paywall'));
    if (!snap.exists()) return DEFAULT_STORE_SETTINGS;
    const data = snap.data();
    return {
      membershipTitle: String(data.membershipTitle || DEFAULT_STORE_SETTINGS.membershipTitle),
      membershipSubtitle: String(
        data.membershipSubtitle ?? DEFAULT_STORE_SETTINGS.membershipSubtitle
      ),
      membershipPriceChf:
        typeof data.membershipPriceChf === 'number'
          ? data.membershipPriceChf
          : DEFAULT_STORE_SETTINGS.membershipPriceChf,
      membershipInterval: (['monthly', 'quarterly', 'yearly'].includes(data.membershipInterval)
        ? data.membershipInterval
        : 'monthly') as MembershipInterval,
      membershipCheckoutUrl: String(data.membershipCheckoutUrl || ''),
      paymentNoteDe: String(data.paymentNoteDe ?? DEFAULT_STORE_SETTINGS.paymentNoteDe),
      paymentNoteEn: String(data.paymentNoteEn ?? DEFAULT_STORE_SETTINGS.paymentNoteEn),
      updatedAt: (data.updatedAt as Timestamp | undefined) ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveStoreSettings(
  input: Omit<StorePaywallSettings, 'updatedAt'>
): Promise<void> {
  const path = 'storeSettings/paywall';
  const payload = {
    membershipTitle: input.membershipTitle.trim().slice(0, 120) || DEFAULT_STORE_SETTINGS.membershipTitle,
    membershipSubtitle: input.membershipSubtitle.trim().slice(0, 300),
    membershipPriceChf: clampPrice(input.membershipPriceChf),
    membershipInterval: input.membershipInterval,
    membershipCheckoutUrl: sanitizeExternalUrl(input.membershipCheckoutUrl, 1000),
    paymentNoteDe: input.paymentNoteDe.trim().slice(0, 1000),
    paymentNoteEn: input.paymentNoteEn.trim().slice(0, 1000),
    updatedAt: serverTimestamp(),
  };

  try {
    const ref = doc(db, 'storeSettings', 'paywall');
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, payload);
    } else {
      await setDoc(ref, payload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listPublishedAudios(): Promise<AudioProduct[]> {
  const path = 'audioProducts';
  try {
    const q = query(
      collection(db, 'audioProducts'),
      where('published', '==', true),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<AudioProduct, 'id'>) }))
      .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listAllAudiosAdmin(): Promise<AudioProduct[]> {
  const path = 'audioProducts';
  try {
    const q = query(collection(db, 'audioProducts'), orderBy('sortOrder', 'asc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AudioProduct, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getProtectedAudioMedia(audioId: string): Promise<AudioPrivateMedia | null> {
  if (!VALID_ID_REGEX.test(audioId)) return null;
  const path = `audioProducts/${audioId}/private/media`;
  try {
    const snap = await getDoc(doc(db, 'audioProducts', audioId, 'private', 'media'));
    if (!snap.exists()) return null;
    return snap.data() as AudioPrivateMedia;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export interface SaveAudioInput {
  id?: string;
  title: string;
  subtitle: string;
  description: string;
  category: AudioCategory;
  durationLabel: string;
  priceChf: number;
  includedInMembership: boolean;
  isFreePreview: boolean;
  previewAudioUrl: string;
  checkoutUrl: string;
  published: boolean;
  sortOrder: number;
  fullAudioUrl: string;
  notes: string;
}

export async function saveAudioProductAndMedia(input: SaveAudioInput): Promise<string> {
  const audioId =
    input.id && VALID_ID_REGEX.test(input.id) ? input.id : slugifyAudioId(input.title);
  const productPath = `audioProducts/${audioId}`;
  const mediaPath = `audioProducts/${audioId}/private/media`;

  const productRef = doc(db, 'audioProducts', audioId);
  const mediaRef = doc(db, 'audioProducts', audioId, 'private', 'media');

  const safeTitle = input.title.trim().slice(0, 160);
  const safeDescription = input.description.trim().slice(0, 2000);
  const safeDuration = input.durationLabel.trim().slice(0, 24) || '10:00 Min.';
  const safeFullUrl = sanitizeExternalUrl(input.fullAudioUrl, 1500);

  if (!safeTitle || !safeDescription || !safeFullUrl) {
    throw new Error('Titel, Beschreibung und gültige Audio-URL sind erforderlich.');
  }

  const baseFields = {
    title: safeTitle,
    subtitle: input.subtitle.trim().slice(0, 200),
    description: safeDescription,
    category: input.category,
    durationLabel: safeDuration,
    priceChf: clampPrice(input.priceChf),
    includedInMembership: Boolean(input.includedInMembership),
    isFreePreview: Boolean(input.isFreePreview),
    previewAudioUrl: sanitizeExternalUrl(input.previewAudioUrl, 1000),
    checkoutUrl: sanitizeExternalUrl(input.checkoutUrl, 1000),
    published: Boolean(input.published),
    sortOrder: clampSortOrder(input.sortOrder),
    updatedAt: serverTimestamp(),
  };

  try {
    const existingProduct = await getDoc(productRef);
    if (existingProduct.exists()) {
      await updateDoc(productRef, baseFields);
    } else {
      await setDoc(productRef, {
        ...baseFields,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, productPath);
  }

  const mediaPayload = {
    audioId,
    fullAudioUrl: safeFullUrl,
    notes: input.notes.trim().slice(0, 1500),
    updatedAt: serverTimestamp(),
  };

  try {
    const existingMedia = await getDoc(mediaRef);
    if (existingMedia.exists()) {
      await updateDoc(mediaRef, {
        fullAudioUrl: mediaPayload.fullAudioUrl,
        notes: mediaPayload.notes,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(mediaRef, mediaPayload);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, mediaPath);
  }

  return audioId;
}

export async function deleteAudioProductAndMedia(audioId: string): Promise<void> {
  if (!VALID_ID_REGEX.test(audioId)) return;
  try {
    await deleteDoc(doc(db, 'audioProducts', audioId, 'private', 'media'));
  } catch {
    // Media subdoc may not exist; continue deleting parent
  }
  const productPath = `audioProducts/${audioId}`;
  try {
    await deleteDoc(doc(db, 'audioProducts', audioId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, productPath);
  }
}

export async function seedStarterCatalog(): Promise<void> {
  const starterItems: SaveAudioInput[] = [
    {
      id: 'der-erste-befehl',
      title: 'Der erste Befehl',
      subtitle: 'Lass Dich fallen — Kostenlose Hörprobe',
      description:
        'Eine ruhige, klare Original-Audioaufnahme von Cat the Fairy. Erlebe Stimme, Tempo und Präsenz direkt als freien Einstieg in die FairyRule Audio-Bibliothek.',
      category: 'befehle',
      durationLabel: 'Hörprobe',
      priceChf: 0,
      includedInMembership: true,
      isFreePreview: true,
      previewAudioUrl: SITE_ASSETS.derErsteBefehlAudio,
      checkoutUrl: '',
      published: true,
      sortOrder: 1,
      fullAudioUrl: SITE_ASSETS.derErsteBefehlAudio,
      notes: 'Höre diese Aufnahme idealerweise mit Kopfhörern in einem ruhigen Moment.',
    },
    {
      id: 'abendritual-stille-hingabe',
      title: 'Abendritual: Stille Hingabe',
      subtitle: 'Geführte Tiefenentspannung & Fokus vor dem Einschlafen',
      description:
        'Lass den Druck des Tages bewusst los und übergib deine Gedanken Schritt für Schritt in ruhige, konsequente Führung. Ideal als tägliches Abendritual.',
      category: 'hypnose',
      durationLabel: '18:00 Min.',
      priceChf: 0,
      includedInMembership: true,
      isFreePreview: false,
      previewAudioUrl: SITE_ASSETS.derErsteBefehlAudio,
      checkoutUrl: '',
      published: true,
      sortOrder: 2,
      fullAudioUrl: SITE_ASSETS.derErsteBefehlAudio,
      notes: 'Lege dein Smartphone auf Flugmodus, nutze Kopfhörer und schließe die Augen.',
    },
    {
      id: 'disziplin-und-klarheit',
      title: 'Morgenfokus: Struktur & Konsequenz',
      subtitle: 'Aktivierende Führung für produktive, klare Tage',
      description:
        'Ein präziser mentaler Anker für den Start in den Tag — gegen Aufschieben, für verlässliche Routinen und bewusste Selbstkontrolle.',
      category: 'rituale',
      durationLabel: '12:30 Min.',
      priceChf: 0,
      includedInMembership: true,
      isFreePreview: false,
      previewAudioUrl: '',
      checkoutUrl: '',
      published: true,
      sortOrder: 3,
      fullAudioUrl: SITE_ASSETS.derErsteBefehlAudio,
      notes: 'Direkt nach dem Aufstehen im Sitzen anhören und danach die Tagesaufgabe notieren.',
    },
  ];

  for (const item of starterItems) {
    await saveAudioProductAndMedia(item);
  }
  await saveStoreSettings(DEFAULT_STORE_SETTINGS);
}

export async function getMyMembership(userId: string): Promise<MembershipRecord | null> {
  if (!VALID_ID_REGEX.test(userId)) return null;
  const path = `memberships/${userId}`;
  try {
    const snap = await getDoc(doc(db, 'memberships', userId));
    if (!snap.exists()) return null;
    return snap.data() as MembershipRecord;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function listMyEntitlements(userId: string): Promise<AudioEntitlementRecord[]> {
  if (!VALID_ID_REGEX.test(userId)) return [];
  const path = `users/${userId}/entitlements`;
  try {
    const q = query(
      collection(db, 'users', userId, 'entitlements'),
      where('userId', '==', userId),
      limit(200)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AudioEntitlementRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listMyPurchaseRequests(userId: string): Promise<PurchaseRequestRecord[]> {
  if (!VALID_ID_REGEX.test(userId)) return [];
  const path = 'purchaseRequests';
  try {
    const q = query(
      collection(db, 'purchaseRequests'),
      where('userId', '==', userId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PurchaseRequestRecord, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createPurchaseRequest(input: {
  userId: string;
  userEmail: string;
  userName: string;
  kind: 'single_audio' | 'membership' | 'custom_audio';
  audioId?: string;
  itemTitle: string;
  amountChf: number;
  paymentMethod: PaymentMethod;
  message: string;
}): Promise<string> {
  const requestId = `req-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `purchaseRequests/${requestId}`;
  const cleanAudioId = input.kind === 'single_audio' ? (input.audioId || '').trim() : '';

  try {
    await setDoc(doc(db, 'purchaseRequests', requestId), {
      userId: input.userId,
      userEmail: input.userEmail.slice(0, 254),
      userName: input.userName.trim().slice(0, 120),
      kind: input.kind,
      audioId: cleanAudioId,
      itemTitle: input.itemTitle.trim().slice(0, 160) || 'FairyRule Audio',
      amountChf: clampPrice(input.amountChf),
      paymentMethod: input.paymentMethod,
      message: input.message.trim().slice(0, 600),
      status: 'pending',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return requestId;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function listUsersAdmin(): Promise<UserProfileRecord[]> {
  const path = 'users';
  try {
    const q = query(collection(db, 'users'), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => d.data() as UserProfileRecord)
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function listMembershipsAdmin(): Promise<MembershipRecord[]> {
  const path = 'memberships';
  try {
    const q = query(collection(db, 'memberships'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as MembershipRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setUserMembershipAdmin(input: {
  userId: string;
  email: string;
  plan: MembershipPlan;
  status: MembershipStatus;
  validUntil: string;
  note: string;
}): Promise<void> {
  if (!VALID_ID_REGEX.test(input.userId)) throw new Error('Ungültige Benutzer-ID');
  const safeValidUntil = VALID_DATE_REGEX.test(input.validUntil.trim())
    ? input.validUntil.trim()
    : '';
  const path = `memberships/${input.userId}`;
  const ref = doc(db, 'memberships', input.userId);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        email: input.email.trim().slice(0, 254),
        plan: input.plan,
        status: input.status,
        validUntil: safeValidUntil,
        note: input.note.trim().slice(0, 400),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: input.userId,
        email: input.email.trim().slice(0, 254),
        plan: input.plan,
        status: input.status,
        validUntil: safeValidUntil,
        note: input.note.trim().slice(0, 400),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listUserEntitlementsAdmin(userId: string): Promise<AudioEntitlementRecord[]> {
  if (!VALID_ID_REGEX.test(userId)) return [];
  const path = `users/${userId}/entitlements`;
  try {
    const q = query(collection(db, 'users', userId, 'entitlements'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as AudioEntitlementRecord);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function setUserEntitlementAdmin(input: {
  userId: string;
  audioId: string;
  status: EntitlementStatus;
  grantType: EntitlementGrantType;
  note: string;
}): Promise<void> {
  if (!VALID_ID_REGEX.test(input.userId) || !VALID_ID_REGEX.test(input.audioId)) {
    throw new Error('Ungültige IDs');
  }
  const path = `users/${input.userId}/entitlements/${input.audioId}`;
  const ref = doc(db, 'users', input.userId, 'entitlements', input.audioId);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        status: input.status,
        grantType: input.grantType,
        note: input.note.trim().slice(0, 300),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: input.userId,
        audioId: input.audioId,
        status: input.status,
        grantType: input.grantType,
        note: input.note.trim().slice(0, 300),
        grantedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listAllPurchaseRequestsAdmin(): Promise<PurchaseRequestRecord[]> {
  const path = 'purchaseRequests';
  try {
    const q = query(collection(db, 'purchaseRequests'), limit(150));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PurchaseRequestRecord, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis() ?? 0) - (a.createdAt?.toMillis() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function resolvePurchaseRequestAdmin(
  req: PurchaseRequestRecord,
  decision: 'approved' | 'declined'
): Promise<void> {
  const path = `purchaseRequests/${req.id}`;
  if (decision === 'approved') {
    if (req.kind === 'membership') {
      await setUserMembershipAdmin({
        userId: req.userId,
        email: req.userEmail,
        plan: 'monthly',
        status: 'active',
        validUntil: '',
        note: `Freigeschaltet via Anfrage ${req.id}`,
      });
    } else if (req.audioId) {
      await setUserEntitlementAdmin({
        userId: req.userId,
        audioId: req.audioId,
        status: 'active',
        grantType: 'single_purchase',
        note: `Einzelkauf via Anfrage ${req.id}`,
      });
    }
  }

  try {
    await updateDoc(doc(db, 'purchaseRequests', req.id), {
      status: decision,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
