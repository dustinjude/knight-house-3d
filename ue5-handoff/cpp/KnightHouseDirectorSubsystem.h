#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Interfaces/IHttpRequest.h"
#include "KnightHouseTypes.h"
#include "KnightHouseDirectorSubsystem.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FKHOnMetersUpdated, const FKHHouseMeters&, NewMeters);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FKHOnRippleTriggered, EKHRippleEvent, EventType, const FString&, Summary);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FKHOnClutterChanged, FName, ClutterKind, FVector, WorldLocationCm);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FKHOnLiveViewUpdated, const FKHDirectorLiveView&, NewView);

class FJsonObject;

/**
 * Knight House Consequence & Story Director Subsystem (UE 5.7 / 5.8+ Mac M5 Max + iOS).
 * Works both standalone (via DT_Cast36 offline state) AND live-linked over HTTP/SSE to
 * Node Consequence Director (server/director-server.mjs on http://127.0.0.1:8787):
 *  - GET /api/state & persistent SSE GET /api/stream (event: view / outputs / ripple)
 *  - POST /api/start, /api/advance, /api/choose, /api/react, /api/minigame
 *  - Fires Blueprint delegates for Lumen lighting shifts, MetaHuman staging & UMG captions
 */
UCLASS(BlueprintType)
class UKnightHouseDirectorSubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()

public:
    virtual void Initialize(FSubsystemCollectionBase& Collection) override;
    virtual void Deinitialize() override;

    /** Hydrate all 36 character states from DT_Cast36 */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|Director")
    void InitializeFromCastTable(UDataTable* CastDataTable);

    /** Apply a local dialogue choice or room activity (offline mode or optimistic feedback) */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|Director")
    FKHHouseMeters ApplyActionOutcome(const FKHActionOutcome& Outcome, const FString& MemorySummary);

    /** Connect to the running Node Consequence Director HTTP/SSE server (e.g. http://127.0.0.1:8787) */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|DirectorLive")
    void ConnectToDirectorServer(const FString& InBaseUrl = TEXT("http://127.0.0.1:8787"));

    /** Close the active /api/stream SSE socket cleanly */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|DirectorLive")
    void DisconnectFromDirectorServer();

    /** Start a scenario pack on the live Director server (POST /api/start) */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|DirectorLive")
    void SendStartScenario(FName ScenarioId);

    /** Advance the active night by one story beat (POST /api/advance) */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|DirectorLive")
    void SendAdvanceBeat();

    /** Choose a branching dialogue/action option (POST /api/choose) */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|DirectorLive")
    void SendChooseOption(const FString& OptionId);

    /** Send a 3D world/MetaHuman reaction to POST /api/react */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|DirectorLive")
    void SendWorldReaction(const FString& EventType, FName TargetId);

    /** Report Beer Pong or DJ Booth mini-game result to POST /api/minigame */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|DirectorLive")
    void SendMiniGameResult(const FString& GameName, bool bWon, int32 PrimaryMetric);

    /** Query a character's live trust/loyalty/drama state */
    UFUNCTION(BlueprintPure, Category = "KnightHouse|Director")
    bool GetCharacterState(FName CharacterId, FKHCharacterState& OutState) const;

    /** Current house-wide meters */
    UFUNCTION(BlueprintPure, Category = "KnightHouse|Director")
    FKHHouseMeters GetHouseMeters() const { return Meters; }

    /** Latest Consequence Director HTTP/SSE view snapshot */
    UFUNCTION(BlueprintPure, Category = "KnightHouse|DirectorLive")
    FKHDirectorLiveView GetLiveView() const { return LiveView; }

    /** Broadcasts whenever KelseyPatience, HouseHeat, PartyEnergy, or GuestCount updates */
    UPROPERTY(BlueprintAssignable, Category = "KnightHouse|Events")
    FKHOnMetersUpdated OnMetersUpdated;

    /** Broadcasts major story ripples (KelseyHouseWarning, CrowdSurge, CrossGroupClash, RoadTrip, GrizzlyChaos) */
    UPROPERTY(BlueprintAssignable, Category = "KnightHouse|Events")
    FKHOnRippleTriggered OnRippleTriggered;

    /** Broadcasts persistent party clutter spawns or full patio cleanup */
    UPROPERTY(BlueprintAssignable, Category = "KnightHouse|Events")
    FKHOnClutterChanged OnClutterChanged;

    /** Broadcasts whenever /api/state, /api/stream, or a POST call updates LiveView */
    UPROPERTY(BlueprintAssignable, Category = "KnightHouse|Events")
    FKHOnLiveViewUpdated OnLiveViewUpdated;

protected:
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|State")
    FKHHouseMeters Meters;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|State")
    TMap<FName, FKHCharacterState> Relationships;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|State")
    TArray<FName> CompletedScenes;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString ServerBaseUrl = TEXT("http://127.0.0.1:8787");

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|DirectorLive")
    bool bConnectedToDirectorServer = false;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|DirectorLive")
    int64 LastServerRev = 0;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|DirectorLive")
    FKHDirectorLiveView LiveView;

private:
    static int32 ClampMeter(int32 Value, int32 MinVal = 0, int32 MaxVal = 100);
    static int32 BoundDelta(int32 Delta);
    static EKHRippleEvent ParseRippleTag(const FString& Tag);

    void PostDirectorJson(const FString& EndpointPath, const FString& JsonBody);
    void OpenSseStream();
    void ProcessSseFrame(const FString& FrameText);
    void ApplyServerAnswerJson(const FString& JsonString);
    void HydrateViewObject(const TSharedPtr<FJsonObject>& ViewObj, const FString& LatestLineOverride = TEXT(""));

    FHttpRequestPtr ActiveStreamRequest;
    int32 StreamBytesRead = 0;
    FString StreamBuffer;
};
