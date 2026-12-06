#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Character.h"
#include "KnightHouseTypes.h"
#include "KnightHouseCharacterBase.generated.h"

/**
 * Base Character class for every assembled Knight House MetaHuman in UE 5.7 / 5.8+.
 * Reparent your MetaHuman Blueprint (BP_MH_Kelsey, BP_MH_Taran, etc.) to this class to get
 * automatic DT_Cast36 state binding, Sister Alliance reactions, and room patrol points.
 */
UCLASS(Blueprintable)
class AKnightHouseCharacterBase : public ACharacter
{
    GENERATED_BODY()

public:
    AKnightHouseCharacterBase();

    /** Row name matching DT_Cast36.json (e.g. kelsey, taran, roddy, trevor, jason, melanie, lianna) */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|NPC")
    FName CharacterId;

    /** Default Friday-Night scene triggered when player talks to this MetaHuman */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|NPC")
    FName DefaultDialogueSceneId;

    /** Optional room patrol waypoints around 14431 Stamford Cir (UE5 cm) */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|NPC")
    TArray<FVector> RoomWaypoints;

    /** Pull latest Trust / Loyalty / Drama / Mood from UKnightHouseDirectorSubsystem */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|NPC")
    bool RefreshStateFromDirector(FKHCharacterState& OutState);

    /** Blueprint hook to drive MetaHuman facial expressions (smile, glare, hype) from Mood */
    UFUNCTION(BlueprintImplementableEvent, Category = "KnightHouse|NPC")
    void BP_OnMoodChanged(const FString& NewMood, int32 NewTrust, int32 NewDrama);

    /** Compute normalized Party Sheen, Drama Flush/Tension & Saturday Fatigue shaders for MetaHuman materials */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|NPC")
    void UpdateDynamicMoodMaterialParams(float PartyEnergy, float Drama, bool bIsMorningAfter);

    /** Override in your MetaHuman Blueprint to write SkinSheen / BlushAmount / FatigueAmount scalars */
    UFUNCTION(BlueprintImplementableEvent, Category = "KnightHouse|NPC")
    void BP_ApplyPartyShaderState(float SkinSheen, float BlushAmount, float FatigueAmount);

protected:
    virtual void BeginPlay() override;

    UFUNCTION()
    void HandleDirectorMetersUpdated(const FKHHouseMeters& NewMeters);
};
