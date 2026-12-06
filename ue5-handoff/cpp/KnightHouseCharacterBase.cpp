#include "KnightHouseCharacterBase.h"
#include "KnightHouseDirectorSubsystem.h"
#include "Engine/GameInstance.h"

AKnightHouseCharacterBase::AKnightHouseCharacterBase()
{
    PrimaryActorTick.bCanEverTick = false;
}

void AKnightHouseCharacterBase::BeginPlay()
{
    Super::BeginPlay();

    if (UGameInstance* GI = GetGameInstance())
    {
        if (UKnightHouseDirectorSubsystem* Director = GI->GetSubsystem<UKnightHouseDirectorSubsystem>())
        {
            Director->OnMetersUpdated.AddDynamic(this, &AKnightHouseCharacterBase::HandleDirectorMetersUpdated);
            FKHCharacterState InitState;
            if (RefreshStateFromDirector(InitState))
            {
                BP_OnMoodChanged(InitState.Mood, InitState.Trust, InitState.Drama);
            }
        }
    }
}

bool AKnightHouseCharacterBase::RefreshStateFromDirector(FKHCharacterState& OutState)
{
    if (UGameInstance* GI = GetGameInstance())
    {
        if (const UKnightHouseDirectorSubsystem* Director = GI->GetSubsystem<UKnightHouseDirectorSubsystem>())
        {
            return Director->GetCharacterState(CharacterId, OutState);
        }
    }
    return false;
}

void AKnightHouseCharacterBase::HandleDirectorMetersUpdated(const FKHHouseMeters& NewMeters)
{
    FKHCharacterState Cur;
    if (RefreshStateFromDirector(Cur))
    {
        BP_OnMoodChanged(Cur.Mood, Cur.Trust, Cur.Drama);
    }
}
