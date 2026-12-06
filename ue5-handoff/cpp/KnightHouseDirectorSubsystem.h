#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "KnightHouseTypes.h"
#include "KnightHouseDirectorSubsystem.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FKHOnMetersUpdated, const FKHHouseMeters&, NewMeters);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FKHOnRippleTriggered, EKHRippleEvent, EventType, const FString&, Summary);
DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FKHOnClutterChanged, FName, ClutterKind, FVector, WorldLocationCm);

/**
 * Knight House Consequence & Story Director Subsystem (UE 5.7 / 5.8+ Mac M5 Max + iOS).
 * Direct C++ port of server/director-core.mjs:
 *  - Tracks all 36 UCF characters, trust, loyalty, drama, and memories
 *  - Enforces Melanie & Lianna Sister Alliance propagation
 *  - Tracks Kelsey's Homeowner Patience vs. University Estates HOA House Heat
 *  - Fires Blueprint delegates for Lumen lighting shifts, MetaHuman reactions & clutter spawning
 */
UCLASS(BlueprintType)
class UKnightHouseDirectorSubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()

public:
    virtual void Initialize(FSubsystemCollectionBase& Collection) override;

    /** Hydrate all 36 character states from DT_Cast36 */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|Director")
    void InitializeFromCastTable(UDataTable* CastDataTable);

    /** Apply a dialogue choice or room activity (Beer Pong, DJ Booth, Movie Room, Grizzly) */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|Director")
    FKHHouseMeters ApplyActionOutcome(const FKHActionOutcome& Outcome, const FString& MemorySummary);

    /** Query a character's live trust/loyalty/drama state */
    UFUNCTION(BlueprintPure, Category = "KnightHouse|Director")
    bool GetCharacterState(FName CharacterId, FKHCharacterState& OutState) const;

    /** Current house-wide meters */
    UFUNCTION(BlueprintPure, Category = "KnightHouse|Director")
    FKHHouseMeters GetHouseMeters() const { return Meters; }

    /** Broadcasts whenever KelseyPatience, HouseHeat, PartyEnergy, or GuestCount updates */
    UPROPERTY(BlueprintAssignable, Category = "KnightHouse|Events")
    FKHOnMetersUpdated OnMetersUpdated;

    /** Broadcasts major story ripples (KelseyHouseWarning, CrowdSurge, CrossGroupClash, RoadTrip, GrizzlyChaos) */
    UPROPERTY(BlueprintAssignable, Category = "KnightHouse|Events")
    FKHOnRippleTriggered OnRippleTriggered;

    /** Broadcasts persistent party clutter spawns or full patio cleanup */
    UPROPERTY(BlueprintAssignable, Category = "KnightHouse|Events")
    FKHOnClutterChanged OnClutterChanged;

protected:
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|State")
    FKHHouseMeters Meters;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|State")
    TMap<FName, FKHCharacterState> Relationships;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|State")
    TArray<FName> CompletedScenes;

private:
    static int32 ClampMeter(int32 Value, int32 MinVal = 0, int32 MaxVal = 100);
    static int32 BoundDelta(int32 Delta);
};
