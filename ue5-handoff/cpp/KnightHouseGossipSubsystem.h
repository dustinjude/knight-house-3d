#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "KnightHouseTypes.h"
#include "KnightHouseGossipSubsystem.generated.h"

USTRUCT(BlueprintType)
struct FKHRumorRecord
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Gossip")
    FName RumorId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Gossip")
    FString OriginText;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Gossip")
    FString MutatedText;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Gossip")
    int32 Severity = 1;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Gossip")
    TArray<FName> Carriers;
};

DECLARE_DYNAMIC_MULTICAST_DELEGATE_ThreeParams(FKHOnRumorHop, FName, FromCharacterId, FName, ToCharacterId, const FString&, RumorText);

/**
 * Living Gossip Engine for UE5 (Mac M5 Max + iOS).
 * Propagates multi-hop rumors across all 36 DT_Cast36 characters with instant
 * Melanie <-> Lianna Sister Alliance express hops, feeding unscripted memory
 * directly into UKnightHouseLocalLLMClient!
 */
UCLASS(BlueprintType)
class UKnightHouseGossipSubsystem : public UGameInstanceSubsystem
{
    GENERATED_BODY()

public:
    /** Plant a new rumor triggered by a scene choice, Group Chat, or DJ/Garage stunt */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|Gossip")
    FName PlantRumor(const FString& RumorText, FName SourceId, FName InitialCarrierId, int32 Severity = 1);

    /** Propagate one hop through the social graph (prioritizing Sister Alliance & 14431 residents) */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|Gossip")
    bool PropagateHop(FName& OutFromId, FName& OutToId, FString& OutHeardText);

    /** Returns all active rumors currently known by a specific MetaHuman NPC */
    UFUNCTION(BlueprintPure, Category = "KnightHouse|Gossip")
    TArray<FString> GetRumorsHeardBy(FName CharacterId) const;

    /** Fires whenever a rumor transmits from one character to another */
    UPROPERTY(BlueprintAssignable, Category = "KnightHouse|Gossip")
    FKHOnRumorHop OnRumorHop;

protected:
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|Gossip")
    TArray<FKHRumorRecord> ActiveRumors;
};
