#pragma once

#include "CoreMinimal.h"
#include "Blueprint/UserWidget.h"
#include "KnightHouseTypes.h"
#include "KnightHouseHUDWidgetBase.generated.h"

class UKnightHouseDirectorSubsystem;

/**
 * UMG HUD Base Widget for Knight House (Mac M5 Max + iPhone 18 Pro Max).
 * Automatically binds to UKnightHouseDirectorSubsystem delegates on NativeConstruct
 * and forwards live Kelsey Patience, House Heat, Party Energy, and Ripple events
 * directly to Blueprint / UMG animations & mobile glass pills.
 */
UCLASS(Abstract, Blueprintable)
class UKnightHouseHUDWidgetBase : public UUserWidget
{
    GENERATED_BODY()

public:
    /** Triggered whenever house meters update (bind your UMG progress bars / pill text here) */
    UFUNCTION(BlueprintImplementableEvent, Category = "KnightHouse|HUD")
    void OnMetersChangedBP(const FKHHouseMeters& NewMeters);

    /** Triggered whenever a major Friday-Night ripple fires (toast / UCF Group Chat ping) */
    UFUNCTION(BlueprintImplementableEvent, Category = "KnightHouse|HUD")
    void OnRippleAlertBP(EKHRippleEvent EventType, const FString& Summary);

protected:
    virtual void NativeConstruct() override;
    virtual void NativeDestruct() override;

private:
    UPROPERTY()
    TObjectPtr<UKnightHouseDirectorSubsystem> CachedDirector;

    UFUNCTION()
    void HandleMetersUpdated(const FKHHouseMeters& NewMeters);

    UFUNCTION()
    void HandleRippleTriggered(EKHRippleEvent EventType, const FString& Summary);
};
