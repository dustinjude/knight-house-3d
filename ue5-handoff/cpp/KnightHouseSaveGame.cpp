#include "KnightHouseSaveGame.h"
#include "Kismet/GameplayStatics.h"

bool UKnightHouseSaveGame::SaveKnightHouseSlot(UKnightHouseSaveGame* SaveObject)
{
    if (!SaveObject)
    {
        return false;
    }
    const FString Slot = SaveObject->SaveSlotName.IsEmpty()
        ? TEXT("KnightHouse_FridayNight_01")
        : SaveObject->SaveSlotName;
    return UGameplayStatics::SaveGameToSlot(SaveObject, Slot, SaveObject->UserIndex);
}

UKnightHouseSaveGame* UKnightHouseSaveGame::LoadKnightHouseSlot(const FString& SlotName, int32 InUserIndex)
{
    const FString Slot = SlotName.IsEmpty() ? TEXT("KnightHouse_FridayNight_01") : SlotName;
    if (!UGameplayStatics::DoesSaveGameExist(Slot, InUserIndex))
    {
        return nullptr;
    }
    return Cast<UKnightHouseSaveGame>(UGameplayStatics::LoadGameFromSlot(Slot, InUserIndex));
}
