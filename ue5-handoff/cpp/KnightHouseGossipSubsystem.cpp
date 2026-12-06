#include "KnightHouseGossipSubsystem.h"
#include "KnightHouseDirectorSubsystem.h"
#include "Engine/GameInstance.h"

FName UKnightHouseGossipSubsystem::PlantRumor(
    const FString& RumorText,
    FName SourceId,
    FName InitialCarrierId,
    int32 Severity)
{
    FKHRumorRecord Rec;
    Rec.RumorId = FName(*FString::Printf(TEXT("R_%d"), ActiveRumors.Num() + 1));
    Rec.OriginText = RumorText;
    Rec.MutatedText = RumorText;
    Rec.Severity = FMath::Clamp(Severity, 1, 3);
    Rec.Carriers.Add(SourceId);
    if (!InitialCarrierId.IsNone() && InitialCarrierId != SourceId)
    {
        Rec.Carriers.Add(InitialCarrierId);
        OnRumorHop.Broadcast(SourceId, InitialCarrierId, Rec.MutatedText);
    }
    ActiveRumors.Add(Rec);
    return Rec.RumorId;
}

bool UKnightHouseGossipSubsystem::PropagateHop(FName& OutFromId, FName& OutToId, FString& OutHeardText)
{
    if (ActiveRumors.Num() == 0)
    {
        return false;
    }

    static const FName PriorityCast[] = {
        FName(TEXT("taran")), FName(TEXT("kelsey")), FName(TEXT("roddy")),
        FName(TEXT("trevor")), FName(TEXT("jason")), FName(TEXT("melanie")),
        FName(TEXT("lianna")), FName(TEXT("izzy")), FName(TEXT("leah"))
    };

    FKHRumorRecord& Rec = ActiveRumors.Last();
    if (Rec.Carriers.Num() == 0)
    {
        return false;
    }

    OutFromId = Rec.Carriers.Last();
    OutToId = NAME_None;

    // Sister Alliance Express Hop: Melanie <-> Lianna always alert each other first
    if (OutFromId == FName(TEXT("melanie")) && !Rec.Carriers.Contains(FName(TEXT("lianna"))))
    {
        OutToId = FName(TEXT("lianna"));
    }
    else if (OutFromId == FName(TEXT("lianna")) && !Rec.Carriers.Contains(FName(TEXT("melanie"))))
    {
        OutToId = FName(TEXT("melanie"));
    }
    else
    {
        for (const FName& Candidate : PriorityCast)
        {
            if (!Rec.Carriers.Contains(Candidate))
            {
                OutToId = Candidate;
                break;
            }
        }
    }

    if (OutToId.IsNone())
    {
        return false;
    }

    Rec.Carriers.Add(OutToId);
    if (Rec.Carriers.Num() >= 5 && !Rec.MutatedText.StartsWith(TEXT("[HOT] ")))
    {
        Rec.MutatedText = FString::Printf(TEXT("[HOT] Everyone in 14431 heard: %s"), *Rec.OriginText);
    }

    OutHeardText = Rec.MutatedText;
    OnRumorHop.Broadcast(OutFromId, OutToId, OutHeardText);
    return true;
}

TArray<FString> UKnightHouseGossipSubsystem::GetRumorsHeardBy(FName CharacterId) const
{
    TArray<FString> Result;
    for (const FKHRumorRecord& Rec : ActiveRumors)
    {
        if (Rec.Carriers.Contains(CharacterId))
        {
            Result.Add(Rec.MutatedText);
        }
    }
    return Result;
}
