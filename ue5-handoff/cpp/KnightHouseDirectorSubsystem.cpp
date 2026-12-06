#include "KnightHouseDirectorSubsystem.h"

void UKnightHouseDirectorSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    Meters = FKHHouseMeters();
}

int32 UKnightHouseDirectorSubsystem::ClampMeter(int32 Value, int32 MinVal, int32 MaxVal)
{
    return FMath::Clamp(Value, MinVal, MaxVal);
}

int32 UKnightHouseDirectorSubsystem::BoundDelta(int32 Delta)
{
    return FMath::Clamp(Delta, -25, 25);
}

void UKnightHouseDirectorSubsystem::InitializeFromCastTable(UDataTable* CastDataTable)
{
    Relationships.Empty();
    if (!CastDataTable)
    {
        UE_LOG(LogTemp, Warning, TEXT("[KnightHouse] InitializeFromCastTable called with null DataTable."));
        return;
    }

    static const FString Context(TEXT("KnightHouseCastInit"));
    TArray<FName> RowNames = CastDataTable->GetRowNames();
    for (const FName& RowName : RowNames)
    {
        if (const FKHCharacterRow* Row = CastDataTable->FindRow<FKHCharacterRow>(RowName, Context))
        {
            FKHCharacterState State;
            State.CharacterId = RowName;
            State.DisplayName = Row->DisplayName;
            State.Group = Row->Group;
            State.Trust = Row->LoyaltyBaseline;
            State.Loyalty = Row->LoyaltyBaseline;
            State.Drama = (Row->Group == TEXT("dustin_other_group")) ? 22 : 12;
            State.Mood = (Row->Species == TEXT("dog")) ? TEXT("happy") : TEXT("chill");

            // Bind sister alliance links (Melanie <-> Lianna)
            if (RowName == FName(TEXT("melanie")))
            {
                State.SisterIds.Add(FName(TEXT("lianna")));
            }
            else if (RowName == FName(TEXT("lianna")))
            {
                State.SisterIds.Add(FName(TEXT("melanie")));
            }

            Relationships.Add(RowName, State);
        }
    }

    UE_LOG(LogTemp, Log, TEXT("[KnightHouse] Hydrated %d UCF cast members into Consequence Director."), Relationships.Num());
    OnMetersUpdated.Broadcast(Meters);
}

FKHHouseMeters UKnightHouseDirectorSubsystem::ApplyActionOutcome(const FKHActionOutcome& Outcome, const FString& MemorySummary)
{
    const int32 TrustD = BoundDelta(Outcome.TrustDelta);
    const int32 LoyaltyD = BoundDelta(Outcome.LoyaltyDelta);
    const int32 DramaD = BoundDelta(Outcome.DramaDelta);
    const int32 HeatD = BoundDelta(Outcome.HouseHeatDelta);
    const int32 PartyD = BoundDelta(Outcome.PartyEnergyDelta);
    const int32 RepD = BoundDelta(Outcome.CampusRepDelta);

    // 1. Update primary character + Melanie/Lianna Sister Alliance propagation
    if (FKHCharacterState* Target = Relationships.Find(Outcome.TargetCharacterId))
    {
        Target->Trust = ClampMeter(Target->Trust + TrustD);
        Target->Loyalty = ClampMeter(Target->Loyalty + LoyaltyD);
        Target->Drama = ClampMeter(Target->Drama + DramaD);
        if (!MemorySummary.IsEmpty())
        {
            Target->Memories.Add(MemorySummary);
        }

        // Sister Alliance Rule: Melanie and Lianna always back each other up
        for (const FName& SisterId : Target->SisterIds)
        {
            if (FKHCharacterState* Sister = Relationships.Find(SisterId))
            {
                Sister->Trust = ClampMeter(Sister->Trust + FMath::RoundToInt(TrustD * 0.75f));
                Sister->Loyalty = ClampMeter(Sister->Loyalty + FMath::RoundToInt(LoyaltyD * 0.85f));
                Sister->Drama = ClampMeter(Sister->Drama + FMath::RoundToInt(DramaD * 0.70f));
                Sister->Memories.Add(FString::Printf(TEXT("Sister Alliance ripple: %s"), *MemorySummary));
            }
        }
    }

    // 2. Update house-wide meters (14431 Stamford Cir)
    Meters.HouseHeat = ClampMeter(Meters.HouseHeat + HeatD);
    Meters.KelseyPatience = ClampMeter(Meters.KelseyPatience - FMath::RoundToInt(HeatD * 0.85f));
    Meters.PartyEnergy = ClampMeter(Meters.PartyEnergy + PartyD);
    Meters.CampusRep = ClampMeter(Meters.CampusRep + RepD);
    Meters.GuestCount = ClampMeter(Meters.GuestCount + Outcome.GuestDelta, 6, 85);

    if (Outcome.bSetsCrossGroup)
    {
        Meters.bCrossGroupPresent = true;
    }

    if (Outcome.bClearsClutter)
    {
        OnClutterChanged.Broadcast(FName(TEXT("ClearAll")), FVector::ZeroVector);
    }

    // 3. Fire Gameplay Ripple Event (or auto-escalate Kelsey Warning if HOA heat > 70)
    EKHRippleEvent FinalRipple = Outcome.RippleEvent;
    if (FinalRipple == EKHRippleEvent::None && Meters.HouseHeat >= 72)
    {
        FinalRipple = EKHRippleEvent::KelseyHouseWarning;
    }

    if (FinalRipple != EKHRippleEvent::None)
    {
        OnRippleTriggered.Broadcast(FinalRipple, Outcome.DialogueResponse);
    }

    OnMetersUpdated.Broadcast(Meters);
    return Meters;
}

bool UKnightHouseDirectorSubsystem::GetCharacterState(FName CharacterId, FKHCharacterState& OutState) const
{
    if (const FKHCharacterState* Found = Relationships.Find(CharacterId))
    {
        OutState = *Found;
        return true;
    }
    return false;
}
