#pragma once

#include "CoreMinimal.h"
#include "Components/ActorComponent.h"
#include "KnightHouseAudioReactiveComponent.generated.h"

class UMaterialParameterCollection;

/**
 * Attach to BP_DJBooth or 14431 Living Room Lighting Rig on Mac M5 Max.
 * Pipes live Spotify / Apple Music / Audio Synesthesia bass & high bands
 * into MPC_KnightHouseParty for Lumen emissive bars, sweeping neon cones,
 * and automatic Kelsey HOA noise escalation when BassIntensity spikes!
 */
UCLASS(ClassGroup = (KnightHouse), meta = (BlueprintSpawnableComponent))
class UKnightHouseAudioReactiveComponent : public UActorComponent
{
    GENERATED_BODY()

public:
    UKnightHouseAudioReactiveComponent();

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Audio")
    TObjectPtr<UMaterialParameterCollection> PartyMaterialCollection;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Audio")
    float SmoothingSpeed = 12.0f;

    /** Feed Bass [0..1] & High [0..1] from UE5 Audio Synesthesia (ConstantQ / LoudnessNRT) */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|Audio")
    void PushSpectrumLevels(float InBass, float InHigh, float DeltaSeconds);

    /** Current smoothed laser cone sweep speed multiplier */
    UFUNCTION(BlueprintPure, Category = "KnightHouse|Audio")
    float GetLaserSweepSpeed() const { return 1.0f + SmoothedBass * 1.4f; }

protected:
    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|Audio")
    float SmoothedBass = 0.0f;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|Audio")
    float SmoothedHigh = 0.0f;
};
