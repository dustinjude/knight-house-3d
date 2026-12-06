#include "KnightHouseInteractable.h"
#include "Components/SphereComponent.h"
#include "Components/StaticMeshComponent.h"
#include "GameFramework/Pawn.h"

AKnightHouseInteractable::AKnightHouseInteractable()
{
    PrimaryActorTick.bCanEverTick = false;

    Root = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
    SetRootComponent(Root);

    StationMesh = CreateDefaultSubobject<UStaticMeshComponent>(TEXT("StationMesh"));
    StationMesh->SetupAttachment(Root);

    TriggerSphere = CreateDefaultSubobject<USphereComponent>(TEXT("TriggerSphere"));
    TriggerSphere->SetupAttachment(Root);
    TriggerSphere->SetSphereRadius(InteractRadiusCm);
    TriggerSphere->SetCollisionProfileName(TEXT("Trigger"));
}

void AKnightHouseInteractable::BeginPlay()
{
    Super::BeginPlay();
    TriggerSphere->SetSphereRadius(InteractRadiusCm);
    TriggerSphere->OnComponentBeginOverlap.AddDynamic(this, &AKnightHouseInteractable::HandleOverlapBegin);
    TriggerSphere->OnComponentEndOverlap.AddDynamic(this, &AKnightHouseInteractable::HandleOverlapEnd);
}

void AKnightHouseInteractable::TriggerInteract(AActor* InteractingPlayer)
{
    OnStationInteracted.Broadcast(SceneId);
    BP_OnInteractActivated(InteractingPlayer);
}

void AKnightHouseInteractable::HandleOverlapBegin(UPrimitiveComponent* OverlappedComp, AActor* OtherActor,
    UPrimitiveComponent* OtherComp, int32 OtherBodyIndex, bool bFromSweep, const FHitResult& SweepResult)
{
    if (const APawn* Pawn = Cast<APawn>(OtherActor))
    {
        if (Pawn->IsPlayerControlled())
        {
            BP_OnProximityChanged(true);
        }
    }
}

void AKnightHouseInteractable::HandleOverlapEnd(UPrimitiveComponent* OverlappedComp, AActor* OtherActor,
    UPrimitiveComponent* OtherComp, int32 OtherBodyIndex)
{
    if (const APawn* Pawn = Cast<APawn>(OtherActor))
    {
        if (Pawn->IsPlayerControlled())
        {
            BP_OnProximityChanged(false);
        }
    }
}
