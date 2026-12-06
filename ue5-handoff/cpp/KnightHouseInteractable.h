#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "KnightHouseTypes.h"
#include "KnightHouseInteractable.generated.h"

class USphereComponent;
class UStaticMeshComponent;

DECLARE_DYNAMIC_MULTICAST_DELEGATE_OneParam(FKHOnStationInteracted, FName, SceneId);

/**
 * Interactive 14431 Stamford Cir Room Station (Garage Beer Pong, DJ Booth, Movie Room Projector,
 * Kitchen Island, Balcony Overlook). Drop into L_14431_StamfordCir and link SceneId to DT_Dialogue_FridayNight.
 */
UCLASS(Blueprintable)
class AKnightHouseInteractable : public AActor
{
    GENERATED_BODY()

public:
    AKnightHouseInteractable();

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|Station")
    TObjectPtr<USceneComponent> Root;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|Station")
    TObjectPtr<UStaticMeshComponent> StationMesh;

    UPROPERTY(VisibleAnywhere, BlueprintReadOnly, Category = "KnightHouse|Station")
    TObjectPtr<USphereComponent> TriggerSphere;

    /** Matches SceneId in DT_Dialogue_FridayNight (e.g. scene_garage_pong, scene_dj_booth) */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Station")
    FName SceneId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Station")
    FText PromptLabel;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Station")
    float InteractRadiusCm = 280.0f;

    UPROPERTY(BlueprintAssignable, Category = "KnightHouse|Station")
    FKHOnStationInteracted OnStationInteracted;

    /** Called by PlayerController / UI button when player triggers this station */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|Station")
    void TriggerInteract(AActor* InteractingPlayer);

    /** Blueprint hook for visual feedback (e.g. switch DJ strobe, toggle 120" Movie Projector) */
    UFUNCTION(BlueprintImplementableEvent, Category = "KnightHouse|Station")
    void BP_OnInteractActivated(AActor* InteractingPlayer);

    /** Blueprint hook when player enters/leaves proximity radius to show/hide floating prompt */
    UFUNCTION(BlueprintImplementableEvent, Category = "KnightHouse|Station")
    void BP_OnProximityChanged(bool bPlayerInRange);

protected:
    virtual void BeginPlay() override;

    UFUNCTION()
    void HandleOverlapBegin(UPrimitiveComponent* OverlappedComp, AActor* OtherActor,
        UPrimitiveComponent* OtherComp, int32 OtherBodyIndex, bool bFromSweep, const FHitResult& SweepResult);

    UFUNCTION()
    void HandleOverlapEnd(UPrimitiveComponent* OverlappedComp, AActor* OtherActor,
        UPrimitiveComponent* OtherComp, int32 OtherBodyIndex);
};
