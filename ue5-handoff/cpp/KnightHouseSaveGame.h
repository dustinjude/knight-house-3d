#pragma once

#include "CoreMinimal.h"
#include "GameFramework/SaveGame.h"
#include "KnightHouseTypes.h"
#include "KnightHouseSaveGame.generated.h"

/**
 * Persistent Friday-Night save slot for Knight House (Mac M5 Max + iPhone 18 Pro Max).
 * Serializes all 36 character relationships, 14431 house meters, completed scenes,
 * Beer Pong high score, and Living Room DJ Deck best combo.
 */
UCLASS(BlueprintType)
class UKnightHouseSaveGame : public USaveGame
{
    GENERATED_BODY()

public:
    UPROPERTY(VisibleAnywhere, BlueprintReadWrite, Category = "KnightHouse|Save")
    FString SaveSlotName = TEXT("KnightHouse_FridayNight_01");

    UPROPERTY(VisibleAnywhere, BlueprintReadWrite, Category = "KnightHouse|Save")
    int32 UserIndex = 0;

    UPROPERTY(VisibleAnywhere, BlueprintReadWrite, Category = "KnightHouse|Save")
    FKHHouseMeters SavedMeters;

    UPROPERTY(VisibleAnywhere, BlueprintReadWrite, Category = "KnightHouse|Save")
    TMap<FName, FKHCharacterState> SavedRelationships;

    UPROPERTY(VisibleAnywhere, BlueprintReadWrite, Category = "KnightHouse|Save")
    TArray<FName> CompletedScenes;

    UPROPERTY(VisibleAnywhere, BlueprintReadWrite, Category = "KnightHouse|Save")
    int32 BeerPongBestCups = 0;

    UPROPERTY(VisibleAnywhere, BlueprintReadWrite, Category = "KnightHouse|Save")
    int32 DjBestCombo = 0;

    UPROPERTY(VisibleAnywhere, BlueprintReadWrite, Category = "KnightHouse|Save")
    FString ActiveLightingPreset = TEXT("Golden_Hour_PreGame");

    /** Convenience Blueprint helper to save immediately to disk (Mac & iOS sandbox safe) */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|Save")
    static bool SaveKnightHouseSlot(UKnightHouseSaveGame* SaveObject);

    /** Convenience Blueprint helper to load an existing save slot or return nullptr */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|Save")
    static UKnightHouseSaveGame* LoadKnightHouseSlot(const FString& SlotName = TEXT("KnightHouse_FridayNight_01"), int32 InUserIndex = 0);
};
