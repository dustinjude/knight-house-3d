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

void AKnightHouseCharacterBase::UpdateDynamicMoodMaterialParams(float PartyEnergy, float Drama, bool bIsMorningAfter)
{
    const float SkinSheen = FMath::Clamp(PartyEnergy / 100.0f, 0.0f, 1.0f);
    const float BlushAmount = FMath::Clamp(Drama / 100.0f, 0.0f, 1.0f);
    const float FatigueAmount = bIsMorningAfter ? FMath::Clamp(0.45f + (PartyEnergy / 200.0f), 0.0f, 1.0f) : 0.0f;
    BP_ApplyPartyShaderState(SkinSheen, BlushAmount, FatigueAmount);
}

void AKnightHouseCharacterBase::HandleDirectorMetersUpdated(const FKHHouseMeters& NewMeters)
{
    FKHCharacterState Cur;
    if (RefreshStateFromDirector(Cur))
    {
        BP_OnMoodChanged(Cur.Mood, Cur.Trust, Cur.Drama);
        UpdateDynamicMoodMaterialParams(static_cast<float>(NewMeters.PartyEnergy), static_cast<float>(Cur.Drama), false);
    }
}
