#include "KnightHouseHUDWidgetBase.h"
#include "KnightHouseDirectorSubsystem.h"
#include "Engine/GameInstance.h"

void UKnightHouseHUDWidgetBase::NativeConstruct()
{
    Super::NativeConstruct();

    if (UGameInstance* GI = GetGameInstance())
    {
        CachedDirector = GI->GetSubsystem<UKnightHouseDirectorSubsystem>();
        if (CachedDirector)
        {
            CachedDirector->OnMetersUpdated.AddDynamic(this, &UKnightHouseHUDWidgetBase::HandleMetersUpdated);
            CachedDirector->OnRippleTriggered.AddDynamic(this, &UKnightHouseHUDWidgetBase::HandleRippleTriggered);
            // Push initial snapshot so HUD pills populate on first frame
            OnMetersChangedBP(CachedDirector->GetHouseMeters());
        }
    }
}

void UKnightHouseHUDWidgetBase::NativeDestruct()
{
    if (CachedDirector)
    {
        CachedDirector->OnMetersUpdated.RemoveDynamic(this, &UKnightHouseHUDWidgetBase::HandleMetersUpdated);
        CachedDirector->OnRippleTriggered.RemoveDynamic(this, &UKnightHouseHUDWidgetBase::HandleRippleTriggered);
        CachedDirector = nullptr;
    }
    Super::NativeDestruct();
}

void UKnightHouseHUDWidgetBase::HandleMetersUpdated(const FKHHouseMeters& NewMeters)
{
    OnMetersChangedBP(NewMeters);
}

void UKnightHouseHUDWidgetBase::HandleRippleTriggered(EKHRippleEvent EventType, const FString& Summary)
{
    OnRippleAlertBP(EventType, Summary);
}
