// The `LogresField` TurboModule (spec: src/NativeLogresField.ts). Every method forwards to the Swift class `LogresFieldHost`,
// which owns the field-ios `FieldSession`, the device key and the Keychain store. This file holds no logic.
//
// Events (SessionChanged, SessionEnded, ...) go out through RCTEventEmitter, which is what `new NativeEventEmitter(
// native)` in FieldClient subscribes to. Rejections carry the code and, as the NSError user-info, `status`,
// `retryAfterSeconds` and `violations` when present.
#import <React/RCTBridgeModule.h>
#import <React/RCTEventEmitter.h>
#import <ReactCommon/RCTTurboModule.h>
#import <LogresFieldSpec/LogresFieldSpec.h>

#import "LogresFieldReactNative-Swift.h"

@interface LogresField : RCTEventEmitter <NativeLogresFieldSpec>
@end

@implementation LogresField {
  LogresFieldHost *_host;
}

RCT_EXPORT_MODULE(LogresField)

+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

- (instancetype)init
{
  if ((self = [super init])) {
    _host = [LogresFieldHost new];
    __weak LogresField *weakSelf = self;
    _host.eventSink = ^(NSString *name, NSDictionary<NSString *, id> *body) {
      [weakSelf sendEventWithName:name body:body];
    };
  }
  return self;
}

- (void)invalidate
{
  [_host invalidate];
  _host.eventSink = nil;
  [super invalidate];
}

- (NSArray<NSString *> *)supportedEvents
{
  return @[ @"SessionChanged", @"SessionEnded", @"PinChangeRequired", @"ExpiryWarning", @"Locked", @"WorkerLocked", @"UnlockKeyChanged" ];
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:(const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeLogresFieldSpecJSI>(params);
}

// MARK: promise plumbing

static void (^LogresRejecter(RCTPromiseRejectBlock reject))(NSString *, NSString *, NSDictionary<NSString *, id> *)
{
  return ^(NSString *code, NSString *message, NSDictionary<NSString *, id> *info) {
    NSError *err = info.count > 0 ? [NSError errorWithDomain:@"io.logres.field" code:0 userInfo:info] : nil;
    reject(code, message, err);
  };
}

// MARK: session owner

- (void)configure:(NSDictionary *)config resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host configure:config resolve:resolve reject:LogresRejecter(reject)];
}

- (void)restore:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host restore:resolve reject:LogresRejecter(reject)];
}

- (void)getState:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host getState:resolve reject:LogresRejecter(reject)];
}

- (void)enrol:(NSString *)qrOrCode info:(NSDictionary *)info resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host enrol:qrOrCode info:info resolve:resolve reject:LogresRejecter(reject)];
}

- (void)login:(NSDictionary *)creds resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host login:creds resolve:resolve reject:LogresRejecter(reject)];
}

- (void)redeemSignInCode:(NSString *)code resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host redeemSignInCode:code resolve:resolve reject:LogresRejecter(reject)];
}

- (void)actAs:(NSDictionary *)target resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host actAs:target resolve:resolve reject:LogresRejecter(reject)];
}

- (void)endImpersonation:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host endImpersonation:resolve reject:LogresRejecter(reject)];
}

- (void)changePin:(NSString *)currentPin newPin:(NSString *)newPin resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host changePin:currentPin newPin:newPin resolve:resolve reject:LogresRejecter(reject)];
}

- (void)getPhoto:(NSString *)size haveVersion:(NSString *)haveVersion resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host getPhoto:size haveVersion:haveVersion resolve:resolve reject:LogresRejecter(reject)];
}

- (void)setPhoto:(NSString *)bytesB64u contentType:(NSString *)contentType resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host setPhoto:bytesB64u contentType:contentType resolve:resolve reject:LogresRejecter(reject)];
}

- (void)removePhoto:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host removePhoto:resolve reject:LogresRejecter(reject)];
}

- (void)logout:(NSString *)scope resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host logout:scope resolve:resolve reject:LogresRejecter(reject)];
}

- (void)unlock:(NSString *)prompt resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host unlock:prompt resolve:resolve reject:LogresRejecter(reject)];
}

// MARK: unlock keys

- (void)unlockKeyAvailability:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host unlockKeyAvailability:resolve reject:LogresRejecter(reject)];
}

- (void)unlockKey:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host unlockKey:resolve reject:LogresRejecter(reject)];
}

- (void)enableUnlockKey:(NSDictionary *)prompt resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host enableUnlockKey:prompt resolve:resolve reject:LogresRejecter(reject)];
}

- (void)loginWithUnlockKey:(NSDictionary *)prompt resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host loginWithUnlockKey:prompt resolve:resolve reject:LogresRejecter(reject)];
}

- (void)disableUnlockKey:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host disableUnlockKey:resolve reject:LogresRejecter(reject)];
}

- (void)refresh:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host refresh:resolve reject:LogresRejecter(reject)];
}

- (void)headersFor:(NSString *)method url:(NSString *)url resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host headersFor:method url:url resolve:resolve reject:LogresRejecter(reject)];
}

- (void)headersForRetry:(NSString *)method
                    url:(NSString *)url
                  nonce:(NSString *)nonce
                resolve:(RCTPromiseResolveBlock)resolve
                 reject:(RCTPromiseRejectBlock)reject
{
  [_host headersForRetry:method url:url nonce:nonce resolve:resolve reject:LogresRejecter(reject)];
}

- (void)noteNonce:(NSString *)url nonce:(NSString *)nonce
{
  [_host noteNonce:url nonce:nonce];
}

- (void)keepAlive:(BOOL)on
{
  [_host keepAlive:on];
}

// addListener: / removeListeners: come from RCTEventEmitter.

// MARK: key / store

- (void)getOrCreateDeviceKey:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host getOrCreateDeviceKey:resolve reject:LogresRejecter(reject)];
}

- (void)sign:(NSString *)dataB64u resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host sign:dataB64u resolve:resolve reject:LogresRejecter(reject)];
}

- (void)deleteDeviceKey:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host deleteDeviceKey:resolve reject:LogresRejecter(reject)];
}

- (void)storeGet:(NSString *)key prompt:(NSString *)prompt resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host storeGet:key prompt:prompt resolve:resolve reject:LogresRejecter(reject)];
}

- (void)storeSet:(NSString *)key
            value:(NSString *)value
 requireBiometric:(BOOL)requireBiometric
          resolve:(RCTPromiseResolveBlock)resolve
           reject:(RCTPromiseRejectBlock)reject
{
  [_host storeSet:key value:value requireBiometric:requireBiometric resolve:resolve reject:LogresRejecter(reject)];
}

- (void)storeDelete:(NSString *)key resolve:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host storeDelete:key resolve:resolve reject:LogresRejecter(reject)];
}

- (void)biometricAvailable:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [_host biometricAvailable:resolve reject:LogresRejecter(reject)];
}

@end
