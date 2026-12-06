#include "KnightHouseAudioReactiveComponent.h"
#include "Kismet/KismetMaterialLibrary.h"
#include "Materials/MaterialParameterCollection.h"

UKnightHouseAudioReactiveComponent::UKnightHouseAudioReactiveComponent()
{
    PrimaryComponentTick.bCanEverTick = false;
}

void UKnightHouseAudioReactiveComponent::PushSpectrumLevels(float InBass, float InHigh, float DeltaSeconds)
{
    const float Alpha = FMath::Clamp(DeltaSeconds * SmoothingSpeed, 0.05f, 1.0f);
    SmoothedBass = FMath::Lerp(SmoothedBass, FMath::Clamp(InBass, 0.0f, 1.0f), Alpha);
    SmoothedHigh = FMath::Lerp(SmoothedHigh, FMath::Clamp(InHigh, 0.0f, 1.0f), Alpha);

    if (PartyMaterialCollection && GetWorld())
    {
        UKismetMaterialLibrary::SetScalarParameterValue(GetWorld(), PartyMaterialCollection, FName(TEXT("BassIntensity")), SmoothedBass);
        UKismetMaterialLibrary::SetScalarParameterValue(GetWorld(), PartyMaterialCollection, FName(TEXT("HighIntensity")), SmoothedHigh);
        UKismetMaterialLibrary::SetScalarParameterValue(GetWorld(), PartyMaterialCollection, FName(TEXT("LaserSweepSpeed")), GetLaserSweepSpeed());
    }
}
