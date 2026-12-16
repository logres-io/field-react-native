import { type LogresFieldNative } from "./native";
export type DeviceMode = "PERSONAL" | "SHARED" | "UNENROLLED";
export interface Actor {
    id: string;
    type: "field_worker" | "principal" | (string & {});
    name: string;
}
/** All times are ms since the epoch on the device clock. */
export interface Session {
    worker: {
        id: string;
        workerCode: string;
        name: string;
        /** The version of the worker's photo; null when there is none, or photos are off. Follows every sign-in and refresh. */
        photoVersion: string | null;
        /** True only when the client lets a worker set their own photo and this is the worker's own session. */
        canSetOwnPhoto: boolean;
    };
    actor: Actor | null;
    test: boolean;
    /** A shared device-pool account (the access token's `shared` claim). Absent from older native libraries. */
    shared?: boolean;
    deviceMode: DeviceMode;
    deviceId: string | null;
    appCode: string;
    expiresAt: number;
    idleExpiresAt: number;
    refreshExpiresAt: number;
    pinChangeRequired: boolean;
    /** The platform's id of the client the worker belongs to (the access token's `client_id` claim); null when the token does not carry it. */
    clientId: string | null;
    /**
     * The client's identifier (the `client_identifier` claim, e.g. "acme"); null when the token does not carry it.
     * For building addresses and showing a name only: your server takes the client from the verified token, never
     * from what the phone sends.
     */
    clientIdentifier: string | null;
    /**
     * How the login family was signed in (the access token's `amr` claim): ["pin"], ["badge","pin"], ["badge"],
     * ["pin","imp"], ["code","imp"], or ["hwk","uv"] after `loginWithUnlockKey`. Empty when the token does not carry it
     * (absent from a native library older than unlock keys).
     */
    amr?: string[];
    /**
     * What this session may do with unlock keys, from the platform's latest token answer (`unlockKeys`): null when the
     * platform sent none. Updated by every sign-in and refresh. Absent from a native library older than unlock keys.
     */
    unlockKeys?: SessionUnlockKeys | null;
}
/** The token answer's `unlockKeys` (advisory: a registration checks everything again). */
export interface SessionUnlockKeys {
    /** The client's policy has unlock keys on, the session is on its own enrolled PERSONAL phone and is the worker's own. */
    allowed: boolean;
    /** The policy requires an attested key (Android with an attestation chain; never iOS). */
    attestationRequired: boolean;
    /**
     * When this session's window to register a key closes (ms, device clock, for display: the native side counts it on
     * the monotonic clock); null when the answer carried none, and after the app restarts until the next refresh.
     */
    registerExpiresAt: number | null;
}
/**
 * Whether "sign in with fingerprint next time" can be offered now (`unlockKeyAvailability`). Only "AVAILABLE" means
 * offer it; "ENABLED" means this worker already holds a key on this phone.
 */
export type UnlockKeyAvailability = "AVAILABLE" | "ENABLED" | "NOT_ENROLLED" | "SHARED_DEVICE" | "NOT_SIGNED_IN" | "IMPERSONATING" | "PIN_SIGN_IN_REQUIRED" | "OTHER_WORKER" | "OS_TOO_OLD" | "NO_SECURE_HARDWARE" | "BIOMETRIC_NOT_ENROLLED" | "BIOMETRIC_UNAVAILABLE" | "POLICY_OFF" | "ATTESTATION_REQUIRED" | "UNSUPPORTED";
export declare const UNLOCK_KEY_AVAILABILITIES: readonly UnlockKeyAvailability[];
/** The unlock key held on this phone (not secret). Times are ms since the epoch. */
export interface UnlockKeyInfo {
    unlockKeyId: string;
    workerId: string;
    workerCode: string;
    workerName: string;
    deviceId: string;
    createdAt: number;
    /** When the platform will next ask for the PIN, as of its last answer; null when the policy forces no periodic PIN. */
    pinRequiredBy: number | null;
    /** The platform's attestation verdict at registration: NONE, MALFORMED, UNTRUSTED or TRUSTED. */
    attestationVerdict: string;
}
/** The words of the biometric prompt; the library has none of its own. `cancel` is the prompt's button ("Use PIN"). */
export interface UnlockKeyPrompt {
    title: string;
    cancel: string;
    /** Android only (iOS shows `title` as the reason). */
    subtitle?: string;
}
/** The library's own unlock-key codes; the platform's (UNLOCK_KEY_INVALID, PIN_REAUTH_REQUIRED, ...) pass through. */
export declare const UNLOCK_KEY_CODES: {
    readonly NO_UNLOCK_KEY: "NO_UNLOCK_KEY";
    readonly UNLOCK_KEY_INVALIDATED: "UNLOCK_KEY_INVALIDATED";
    readonly UNLOCK_KEYS_UNSUPPORTED: "UNLOCK_KEYS_UNSUPPORTED";
    readonly BIOMETRIC_NOT_ENROLLED: "BIOMETRIC_NOT_ENROLLED";
    readonly BIOMETRIC_LOCKOUT: "BIOMETRIC_LOCKOUT";
    readonly UNLOCK_KEY_OTHER_WORKER: "UNLOCK_KEY_OTHER_WORKER";
};
export type PhotoSize = "thumb" | "full";
/** The worker's own photo as `getPhoto` reads it. `bytes` is the JPEG; null when `notModified`. */
export interface WorkerPhoto {
    bytes: Uint8Array | null;
    contentType: string | null;
    version: string | null;
    /** True when `haveVersion` is still current: keep the bytes you hold. */
    notModified: boolean;
}
export interface PhotoUpload {
    bytes: Uint8Array;
    /** JPEG, PNG or WebP; the platform decides from the bytes, so this may only agree. */
    contentType?: string;
}
export interface DeviceRecord {
    deviceId: string;
    mode: "PERSONAL" | "SHARED";
    clientId: string;
    appCodes: string[];
    platformUrl: string;
}
export interface DeviceInfo {
    platform?: string;
    model?: string;
}
export interface EnrolOptions {
    label?: string;
    deviceInfo?: DeviceInfo;
}
export type LoginCredentials = {
    workerCode: string;
    pin: string;
    badgeToken?: never;
    clientIdentifier?: string;
} | {
    badgeToken: string;
    pin?: string;
    workerCode?: never;
    clientIdentifier?: string;
};
export type ActAsTarget = {
    workerCode: string;
    workerId?: never;
    pin: string;
} | {
    workerId: string;
    workerCode?: never;
    pin: string;
};
export interface UnlockPolicy {
    /** Lock a restored session after a process start. */
    afterColdStart?: boolean;
    /** Lock after the app has been in the background this many ms. */
    afterBackgroundMs?: number;
}
export interface FieldClientConfig {
    platformUrl: string;
    appCode: string;
    clientIdentifier?: string;
    requireUnlock?: UnlockPolicy;
    /** Default [30 min, 10 min]. */
    expiryWarningsMs?: number[];
    /** keepAlive refreshes this long before the idle deadline. Default 2 min. */
    keepAliveLeadMs?: number;
    /**
     * Additional platform origins an enrolment QR may name besides `platformUrl`'s. A QR for any other origin is
     * refused with `PLATFORM_MISMATCH`. Default: none.
     */
    allowedPlatformOrigins?: string[];
}
export type FieldState = "SignedOut" | "SignedIn" | "Locked";
export interface RestoreResult {
    state: FieldState;
    session: Session | null;
    device: DeviceRecord | null;
}
export interface FieldEvents {
    /** `session` is null on sign-out. */
    SessionChanged: {
        session: Session | null;
    };
    /** `reason`: "logout", "invalid_token" or a platform code (INVALID_GRANT, SESSION_EXPIRED, DEVICE_REVOKED, ...). */
    SessionEnded: {
        reason: string;
    };
    PinChangeRequired: {
        session: Session;
    };
    ExpiryWarning: {
        remainingMs: number;
    };
    Locked: {
        session: Session;
    };
    /** `retryAfterSeconds` is absent for a hard lock. */
    WorkerLocked: {
        hard: boolean;
        retryAfterSeconds?: number;
    };
    /** The phone's unlock key was registered (`key`) or forgotten (null: disabled, revoked, invalidated, policy off). */
    UnlockKeyChanged: {
        key: UnlockKeyInfo | null;
    };
}
export type FieldEventName = keyof FieldEvents;
export declare const FIELD_EVENT_NAMES: readonly FieldEventName[];
/**
 * Every failure of a session method. `code` is the field-js code: a platform code (INVALID_CREDENTIALS,
 * INVALID_GRANT, SESSION_EXPIRED, DEVICE_REVOKED, PIN_RESET_REQUIRED, ...), a lower-case DPoP code (invalid_token, use_dpop_nonce),
 * a key/biometric code (KEY_INVALIDATED, BIOMETRIC_UNAVAILABLE, BIOMETRIC_CANCELLED, ...), or the library's own
 * (NETWORK, NOT_ENROLLED, IMPERSONATING, NOT_CONFIGURED, CONFIG_MISMATCH, INTERNAL). Never carries a PIN.
 */
export declare class FieldAuthError extends Error {
    readonly code: string;
    readonly status?: number;
    readonly retryAfterSeconds?: number;
    readonly violations: string[];
    constructor(code: string, message?: string, extra?: {
        status?: number;
        retryAfterSeconds?: number;
        violations?: string[];
    });
}
/**
 * True when the platform refused a PIN check (login, actAs) with 403 `PIN_RESET_REQUIRED`: the worker's PIN was set
 * under an app key that has since been removed. Not a wrong PIN; retrying cannot help. Show "Ask your supervisor to
 * reset your PIN". The device stays enrolled and no session is ended.
 */
export declare function isPinResetRequired(e: unknown): boolean;
/** Native rejection -> FieldAuthError. The native `code` passes through; anything without one is INTERNAL. */
export declare function mapNativeError(e: unknown): FieldAuthError;
export interface NativeEventSource {
    addListener(eventName: string, listener: (payload: unknown) => void): {
        remove(): void;
    };
}
export interface FieldClientOptions {
    /** Defaults to the linked TurboModule. */
    native?: LogresFieldNative;
    /** Defaults to `new NativeEventEmitter(native)`. */
    events?: NativeEventSource;
    /** Defaults to globalThis.fetch. */
    fetch?: (url: string, init?: RequestInit) => Promise<Response>;
}
export type FieldHeaders = {
    Authorization: string;
    DPoP: string;
} & Record<string, string>;
export declare class FieldClient {
    private readonly config;
    private readonly opts;
    private configured;
    private current;
    private currentState;
    private readonly listeners;
    private subscriptions;
    constructor(config: FieldClientConfig, opts?: FieldClientOptions);
    /** The last session this client saw (null when signed out or before [restore]). */
    get session(): Session | null;
    get state(): FieldState;
    /** Loads the stored device and session; also configures the native owner on first use. */
    restore(): Promise<RestoreResult>;
    enrol(codeOrQr: string, opts?: EnrolOptions): Promise<DeviceRecord>;
    login(creds: LoginCredentials): Promise<Session>;
    redeemSignInCode(code: string): Promise<Session>;
    actAs(target: ActAsTarget): Promise<Session>;
    endImpersonation(): Promise<Session | null>;
    /** Changes the PIN, then refreshes (which drops a pinChangeRequired token). */
    changePin(pins: {
        currentPin: string;
        newPin: string;
    }): Promise<Session>;
    /**
     * The signed-in worker's own photo (thumb by default); null when there is none. Pass `haveVersion` to get
     * `notModified` instead of bytes while it is current. Refusals: PHOTOS_DISABLED, TOO_MANY_REQUESTS (`retryAfterSeconds`).
     * Bytes cross the bridge as base64url (one third larger); a thumb is about 5 KB, a full picture about 60 KB.
     */
    getPhoto(opts?: {
        size?: PhotoSize;
        haveVersion?: string | null;
    }): Promise<WorkerPhoto | null>;
    /**
     * Sets the worker's own photo; needs `session.worker.canSetOwnPhoto`. Resolves the session with the new
     * `worker.photoVersion`. Refusals come as codes: OWN_PHOTO_NOT_ALLOWED, IMPERSONATING, PHOTOS_DISABLED,
     * PHOTOS_DISABLED_FOR_CLIENT, PHOTO_EMPTY, PHOTO_TOO_LARGE, PHOTO_UNSUPPORTED_TYPE, PHOTO_TYPE_MISMATCH,
     * PHOTO_DIMENSIONS_TOO_LARGE, PHOTO_UNREADABLE, PHOTO_BUSY, TOO_MANY_REQUESTS.
     */
    setPhoto(photo: PhotoUpload): Promise<Session>;
    /** Removes the worker's own photo (the same rule as setting it). Resolves the session. */
    removePhoto(): Promise<Session>;
    logout(opts?: {
        scope?: "session" | "device-all";
    }): Promise<void>;
    /** App unlock (biometric / device credential). Only when the state is "Locked". */
    unlock(prompt?: string): Promise<Session>;
    refresh(): Promise<Session>;
    /**
     * Whether "sign in with fingerprint next time" can be offered now: after a PIN sign-in on an enrolled PERSONAL phone
     * with a strong biometric, by the worker themselves, while the session's token answer allows it and its register
     * window is open. No network.
     */
    unlockKeyAvailability(): Promise<UnlockKeyAvailability>;
    /** The unlock key held on this phone (whoever's it is), or null. No network. */
    unlockKey(): Promise<UnlockKeyInfo | null>;
    /**
     * Makes the signed-in worker an unlock key and registers it (one biometric prompt). Call right after the PIN
     * sign-in, when the worker agreed. Rejects with the codes in the README; nothing is kept when it fails.
     */
    enableUnlockKey(prompt: UnlockKeyPrompt): Promise<UnlockKeyInfo>;
    /**
     * Signs this phone's unlock-key worker in again without the PIN: the challenge first (a refusal answers without a
     * prompt), then the biometric prompt, then a new session as `login` gives (`amr` ["hwk","uv"]). Every rejection
     * means "sign in with the PIN"; the code says why.
     */
    loginWithUnlockKey(prompt: UnlockKeyPrompt): Promise<Session>;
    /** Turns biometric sign-in off on this phone: deletes the key and revokes it (later, if offline). The session goes on. */
    disableUnlockKey(): Promise<void>;
    /** Declare the worker busy (a trip / tracking is active): the owner refreshes before the idle deadline. */
    keepAlive(on: boolean): Promise<void>;
    /** Authorization + DPoP for one request; refreshes first if needed. Sign when sending, never ahead of time. */
    headersFor(method: string, url: string): Promise<FieldHeaders>;
    /** Sign again after a `401 use_dpop_nonce` (pass the response's `DPoP-Nonce`). */
    headersForRetry(method: string, url: string, nonce: string): Promise<FieldHeaders>;
    /** Feed back a `DPoP-Nonce` seen on any response for this origin. */
    noteNonce(url: string, nonce: string): Promise<void>;
    /**
     * `fetch` with `Authorization: DPoP` and a proof. Retries once on `401 use_dpop_nonce` with the response's
     * `DPoP-Nonce`, and remembers every `DPoP-Nonce` it sees. Network failures reject with code NETWORK.
     */
    fetch(url: string | URL, init?: RequestInit): Promise<Response>;
    /** Subscribe to a native event. Returns the unsubscribe function. */
    on<E extends FieldEventName>(event: E, cb: (payload: FieldEvents[E]) => void): () => void;
    /** Drops all native subscriptions and listeners. */
    dispose(): void;
    private subscribe;
    private dispatch;
    private native;
    private call;
    private took;
    private track;
}
