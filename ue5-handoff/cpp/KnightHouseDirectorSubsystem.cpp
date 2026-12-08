#include "KnightHouseDirectorSubsystem.h"
#include "HttpModule.h"
#include "Interfaces/IHttpResponse.h"
#include "Dom/JsonObject.h"
#include "Serialization/JsonSerializer.h"
#include "Serialization/JsonReader.h"
#include "Serialization/JsonWriter.h"

void UKnightHouseDirectorSubsystem::Initialize(FSubsystemCollectionBase& Collection)
{
    Super::Initialize(Collection);
    Meters = FKHHouseMeters();
}

void UKnightHouseDirectorSubsystem::Deinitialize()
{
    DisconnectFromDirectorServer();
    Super::Deinitialize();
}

int32 UKnightHouseDirectorSubsystem::ClampMeter(int32 Value, int32 MinVal, int32 MaxVal)
{
    return FMath::Clamp(Value, MinVal, MaxVal);
}

int32 UKnightHouseDirectorSubsystem::BoundDelta(int32 Delta)
{
    return FMath::Clamp(Delta, -25, 25);
}

EKHRippleEvent UKnightHouseDirectorSubsystem::ParseRippleTag(const FString& Tag)
{
    if (Tag.Contains(TEXT("KelseyHouseWarning"))) return EKHRippleEvent::KelseyHouseWarning;
    if (Tag.Contains(TEXT("CrowdSurge"))) return EKHRippleEvent::CrowdSurge;
    if (Tag.Contains(TEXT("CrossGroupClash"))) return EKHRippleEvent::CrossGroupClash;
    if (Tag.Contains(TEXT("SpontaneousRoadTrip"))) return EKHRippleEvent::SpontaneousRoadTrip;
    if (Tag.Contains(TEXT("GrizzlyChaos"))) return EKHRippleEvent::GrizzlyChaos;
    return EKHRippleEvent::None;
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
            State.Drama = (Row->Group == TEXT("dustin_other_group") || Row->Group == TEXT("dustin_crew")) ? 22 : 12;
            State.Mood = (Row->Species == TEXT("dog")) ? TEXT("happy") : TEXT("chill");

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

    // 3. Fire Gameplay Ripple Event (or auto-escalate Kelsey Warning if HOA heat >= 72)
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

void UKnightHouseDirectorSubsystem::ConnectToDirectorServer(const FString& InBaseUrl)
{
    DisconnectFromDirectorServer();
    ServerBaseUrl = InBaseUrl.IsEmpty() ? TEXT("http://127.0.0.1:8787") : InBaseUrl;
    while (ServerBaseUrl.EndsWith(TEXT("/")))
    {
        ServerBaseUrl.LeftChopInline(1);
    }

    TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Req = FHttpModule::Get().CreateRequest();
    Req->SetURL(ServerBaseUrl + TEXT("/api/state"));
    Req->SetVerb(TEXT("GET"));
    Req->SetHeader(TEXT("Accept"), TEXT("application/json"));
    Req->OnProcessRequestComplete().BindWeakLambda(this, [this](FHttpRequestPtr, FHttpResponsePtr Response, bool bOk)
    {
        if (bOk && Response.IsValid() && EHttpResponseCodes::IsOk(Response->GetResponseCode()))
        {
            bConnectedToDirectorServer = true;
            ApplyServerAnswerJson(Response->GetContentAsString());
            OpenSseStream();
        }
        else
        {
            bConnectedToDirectorServer = false;
            UE_LOG(LogTemp, Warning, TEXT("[KnightHouse] Director server not reachable at %s"), *ServerBaseUrl);
        }
    });
    Req->ProcessRequest();
}

void UKnightHouseDirectorSubsystem::DisconnectFromDirectorServer()
{
    if (ActiveStreamRequest.IsValid())
    {
        ActiveStreamRequest->CancelRequest();
        ActiveStreamRequest.Reset();
    }
    StreamBytesRead = 0;
    StreamBuffer.Reset();
    bConnectedToDirectorServer = false;
}

void UKnightHouseDirectorSubsystem::OpenSseStream()
{
    if (ActiveStreamRequest.IsValid())
    {
        ActiveStreamRequest->CancelRequest();
        ActiveStreamRequest.Reset();
    }
    StreamBytesRead = 0;
    StreamBuffer.Reset();

    TSharedRef<IHttpRequest, ESPMode::ThreadSafe> StreamReq = FHttpModule::Get().CreateRequest();
    StreamReq->SetURL(ServerBaseUrl + TEXT("/api/stream"));
    StreamReq->SetVerb(TEXT("GET"));
    StreamReq->SetHeader(TEXT("Accept"), TEXT("text/event-stream"));

    StreamReq->OnRequestProgress64().BindWeakLambda(this, [this](FHttpRequestPtr Req, uint64, uint64)
    {
        const FHttpResponsePtr Resp = Req.IsValid() ? Req->GetResponse() : nullptr;
        if (!Resp.IsValid()) return;
        const FString AllText = Resp->GetContentAsString();
        if (AllText.Len() <= StreamBytesRead) return;
        StreamBuffer += AllText.Mid(StreamBytesRead);
        StreamBytesRead = AllText.Len();

        int32 SplitIdx = INDEX_NONE;
        while (StreamBuffer.FindChar(TEXT('\n'), SplitIdx))
        {
            const int32 DoubleIdx = StreamBuffer.Find(TEXT("\n\n"));
            if (DoubleIdx == INDEX_NONE) break;
            const FString Frame = StreamBuffer.Left(DoubleIdx);
            StreamBuffer.RightChopInline(DoubleIdx + 2);
            ProcessSseFrame(Frame);
        }
    });

    StreamReq->OnProcessRequestComplete().BindWeakLambda(this, [this](FHttpRequestPtr, FHttpResponsePtr, bool)
    {
        bConnectedToDirectorServer = false;
    });

    ActiveStreamRequest = StreamReq;
    StreamReq->ProcessRequest();
}

void UKnightHouseDirectorSubsystem::ProcessSseFrame(const FString& FrameText)
{
    if (FrameText.IsEmpty() || FrameText.StartsWith(TEXT(":"))) return;

    TArray<FString> Lines;
    FrameText.ParseIntoArrayLines(Lines);
    FString EventName = TEXT("message");
    FString DataPayload;
    for (const FString& Line : Lines)
    {
        if (Line.StartsWith(TEXT("event:")))
        {
            EventName = Line.Mid(6).TrimStartAndEnd();
        }
        else if (Line.StartsWith(TEXT("data:")))
        {
            if (!DataPayload.IsEmpty()) DataPayload.AppendChar(TEXT('\n'));
            DataPayload += Line.Mid(5).TrimStartAndEnd();
        }
        else if (Line.StartsWith(TEXT("id:")))
        {
            LastServerRev = FMath::Max(LastServerRev, FCString::Atoi64(*Line.Mid(3).TrimStartAndEnd()));
        }
    }

    if (DataPayload.IsEmpty() || DataPayload == TEXT("null")) return;

    if (EventName == TEXT("view"))
    {
        TSharedPtr<FJsonObject> ViewObj;
        TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(DataPayload);
        if (FJsonSerializer::Deserialize(Reader, ViewObj) && ViewObj.IsValid())
        {
            HydrateViewObject(ViewObj);
        }
    }
    else if (EventName == TEXT("ripple"))
    {
        TSharedPtr<FJsonObject> RippleObj;
        TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(DataPayload);
        if (FJsonSerializer::Deserialize(Reader, RippleObj) && RippleObj.IsValid())
        {
            FString Tag, Reason;
            RippleObj->TryGetStringField(TEXT("tag"), Tag);
            RippleObj->TryGetStringField(TEXT("reason"), Reason);
            const EKHRippleEvent Ev = ParseRippleTag(Tag);
            if (Ev != EKHRippleEvent::None)
            {
                OnRippleTriggered.Broadcast(Ev, Reason);
            }
        }
    }
    else if (EventName == TEXT("outputs"))
    {
        TArray<TSharedPtr<FJsonValue>> Arr;
        TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(DataPayload);
        if (FJsonSerializer::Deserialize(Reader, Arr))
        {
            for (const TSharedPtr<FJsonValue>& Val : Arr)
            {
                const TSharedPtr<FJsonObject>* Obj = nullptr;
                if (Val->TryGetObject(Obj) && Obj && (*Obj).IsValid())
                {
                    FString Type, Text;
                    (*Obj)->TryGetStringField(TEXT("type"), Type);
                    if (Type == TEXT("narration") && (*Obj)->TryGetStringField(TEXT("text"), Text))
                    {
                        LiveView.LatestNarration = Text;
                    }
                }
            }
            OnLiveViewUpdated.Broadcast(LiveView);
        }
    }
}

void UKnightHouseDirectorSubsystem::PostDirectorJson(const FString& EndpointPath, const FString& JsonBody)
{
    if (ServerBaseUrl.IsEmpty())
    {
        ServerBaseUrl = TEXT("http://127.0.0.1:8787");
    }
    TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Req = FHttpModule::Get().CreateRequest();
    Req->SetURL(ServerBaseUrl + EndpointPath);
    Req->SetVerb(TEXT("POST"));
    Req->SetHeader(TEXT("Content-Type"), TEXT("application/json"));
    Req->SetHeader(TEXT("Origin"), ServerBaseUrl);
    Req->SetContentAsString(JsonBody.IsEmpty() ? TEXT("{}") : JsonBody);
    Req->OnProcessRequestComplete().BindWeakLambda(this, [this](FHttpRequestPtr, FHttpResponsePtr Response, bool bOk)
    {
        if (bOk && Response.IsValid() && EHttpResponseCodes::IsOk(Response->GetResponseCode()))
        {
            ApplyServerAnswerJson(Response->GetContentAsString());
        }
    });
    Req->ProcessRequest();
}

void UKnightHouseDirectorSubsystem::SendStartScenario(FName ScenarioId)
{
    PostDirectorJson(TEXT("/api/start"), FString::Printf(TEXT("{\"scenarioId\":\"%s\"}"), *ScenarioId.ToString()));
}

void UKnightHouseDirectorSubsystem::SendAdvanceBeat()
{
    PostDirectorJson(TEXT("/api/advance"), TEXT("{}"));
}

void UKnightHouseDirectorSubsystem::SendChooseOption(const FString& OptionId)
{
    PostDirectorJson(TEXT("/api/choose"), FString::Printf(TEXT("{\"optionId\":\"%s\"}"), *OptionId.ReplaceCharWithEscapedChar()));
}

void UKnightHouseDirectorSubsystem::SendWorldReaction(const FString& EventType, FName TargetId)
{
    PostDirectorJson(
        TEXT("/api/react"),
        FString::Printf(
            TEXT("{\"event\":{\"type\":\"%s\",\"actorId\":\"%s\",\"targetId\":\"%s\"}}"),
            *EventType.ReplaceCharWithEscapedChar(),
            *LiveView.PlayerId.ToString(),
            *TargetId.ToString()));
}

void UKnightHouseDirectorSubsystem::SendMiniGameResult(const FString& GameName, bool bWon, int32 PrimaryMetric)
{
    if (GameName == TEXT("beer_pong"))
    {
        PostDirectorJson(
            TEXT("/api/minigame"),
            FString::Printf(
                TEXT("{\"event\":{\"game\":\"beer_pong\",\"type\":\"result\",\"won\":%s,\"cupsLeft\":%d}}"),
                bWon ? TEXT("true") : TEXT("false"),
                PrimaryMetric));
    }
    else
    {
        PostDirectorJson(
            TEXT("/api/minigame"),
            FString::Printf(
                TEXT("{\"event\":{\"game\":\"dj_booth\",\"type\":\"set_end\",\"avgEnergy\":%d,\"trainwrecks\":%d}}"),
                PrimaryMetric,
                bWon ? 0 : 2));
    }
}

void UKnightHouseDirectorSubsystem::ApplyServerAnswerJson(const FString& JsonString)
{
    TSharedPtr<FJsonObject> Root;
    TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(JsonString);
    if (!FJsonSerializer::Deserialize(Reader, Root) || !Root.IsValid()) return;

    double RevNum = 0.0;
    if (Root->TryGetNumberField(TEXT("rev"), RevNum))
    {
        const int64 NewRev = static_cast<int64>(RevNum);
        if (NewRev < LastServerRev) return;
        LastServerRev = NewRev;
    }

    FString LatestNarration;
    const TArray<TSharedPtr<FJsonValue>>* OutputsArr = nullptr;
    if (Root->TryGetArrayField(TEXT("outputs"), OutputsArr) && OutputsArr)
    {
        for (const TSharedPtr<FJsonValue>& Val : *OutputsArr)
        {
            const TSharedPtr<FJsonObject>* Obj = nullptr;
            if (Val->TryGetObject(Obj) && Obj && (*Obj).IsValid())
            {
                FString Type, Text;
                (*Obj)->TryGetStringField(TEXT("type"), Type);
                if (Type == TEXT("narration") && (*Obj)->TryGetStringField(TEXT("text"), Text))
                {
                    LatestNarration = Text;
                }
            }
        }
    }

    const TSharedPtr<FJsonObject>* ViewObj = nullptr;
    if (Root->TryGetObjectField(TEXT("view"), ViewObj) && ViewObj && (*ViewObj).IsValid())
    {
        HydrateViewObject(*ViewObj, LatestNarration);
    }
}

void UKnightHouseDirectorSubsystem::HydrateViewObject(const TSharedPtr<FJsonObject>& ViewObj, const FString& LatestLineOverride)
{
    if (!ViewObj.IsValid()) return;

    const TSharedPtr<FJsonObject>* PlayerObj = nullptr;
    if (ViewObj->TryGetObjectField(TEXT("player"), PlayerObj) && PlayerObj && (*PlayerObj).IsValid())
    {
        FString PId, PName;
        if ((*PlayerObj)->TryGetStringField(TEXT("id"), PId)) LiveView.PlayerId = FName(*PId);
        if ((*PlayerObj)->TryGetStringField(TEXT("name"), PName)) LiveView.PlayerName = PName;
    }

    const TSharedPtr<FJsonObject>* DateObj = nullptr;
    if (ViewObj->TryGetObjectField(TEXT("date"), DateObj) && DateObj && (*DateObj).IsValid())
    {
        (*DateObj)->TryGetStringField(TEXT("iso"), LiveView.DateIso);
        (*DateObj)->TryGetStringField(TEXT("label"), LiveView.DateLabel);
        (*DateObj)->TryGetStringField(TEXT("time"), LiveView.TimeLabel);
        double Mins = 1020;
        if ((*DateObj)->TryGetNumberField(TEXT("minutes"), Mins)) LiveView.MinutesOfDay = static_cast<int32>(Mins);
    }

    const TSharedPtr<FJsonObject>* WorldObj = nullptr;
    if (ViewObj->TryGetObjectField(TEXT("world"), WorldObj) && WorldObj && (*WorldObj).IsValid())
    {
        double V = 0;
        if ((*WorldObj)->TryGetNumberField(TEXT("houseHeat"), V)) Meters.HouseHeat = ClampMeter(static_cast<int32>(V));
        if ((*WorldObj)->TryGetNumberField(TEXT("partyEnergy"), V)) Meters.PartyEnergy = ClampMeter(static_cast<int32>(V));
        if ((*WorldObj)->TryGetNumberField(TEXT("campusRep"), V)) Meters.CampusRep = ClampMeter(static_cast<int32>(V));
        if ((*WorldObj)->TryGetNumberField(TEXT("mess"), V)) Meters.Mess = ClampMeter(static_cast<int32>(V));
        if ((*WorldObj)->TryGetNumberField(TEXT("drama"), V)) Meters.Drama = ClampMeter(static_cast<int32>(V));
    }

    const TArray<TSharedPtr<FJsonValue>>* CastArr = nullptr;
    if (ViewObj->TryGetArrayField(TEXT("cast"), CastArr) && CastArr)
    {
        for (const TSharedPtr<FJsonValue>& Val : *CastArr)
        {
            const TSharedPtr<FJsonObject>* CObj = nullptr;
            if (!Val->TryGetObject(CObj) || !CObj || !(*CObj).IsValid()) continue;
            FString CId, CName, Group, Mood;
            (*CObj)->TryGetStringField(TEXT("id"), CId);
            if (CId.IsEmpty()) continue;
            const FName Key(*CId);
            FKHCharacterState& State = Relationships.FindOrAdd(Key);
            State.CharacterId = Key;
            if ((*CObj)->TryGetStringField(TEXT("displayName"), CName)) State.DisplayName = CName;
            if ((*CObj)->TryGetStringField(TEXT("group"), Group)) State.Group = Group;
            if ((*CObj)->TryGetStringField(TEXT("mood"), Mood)) State.Mood = Mood;

            const TSharedPtr<FJsonObject>* RelObj = nullptr;
            if ((*CObj)->TryGetObjectField(TEXT("rel"), RelObj) && RelObj && (*RelObj).IsValid())
            {
                double T = 75, L = 75, D = 12;
                if ((*RelObj)->TryGetNumberField(TEXT("trust"), T)) State.Trust = ClampMeter(static_cast<int32>(T));
                if ((*RelObj)->TryGetNumberField(TEXT("loyalty"), L)) State.Loyalty = ClampMeter(static_cast<int32>(L));
                if ((*RelObj)->TryGetNumberField(TEXT("drama"), D)) State.Drama = ClampMeter(static_cast<int32>(D));
                if (CId == TEXT("kelsey")) Meters.KelseyPatience = State.Trust;
            }
        }
    }

    LiveView.Scenario = FKHDirectorScenarioView();
    const TSharedPtr<FJsonObject>* ScObj = nullptr;
    if (ViewObj->TryGetObjectField(TEXT("scenario"), ScObj) && ScObj && (*ScObj).IsValid())
    {
        LiveView.Scenario.bActive = true;
        FString SId, STitle;
        if ((*ScObj)->TryGetStringField(TEXT("id"), SId)) LiveView.Scenario.ScenarioId = FName(*SId);
        if ((*ScObj)->TryGetStringField(TEXT("title"), STitle)) LiveView.Scenario.Title = STitle;
        double BIdx = 0, BTot = 0;
        if ((*ScObj)->TryGetNumberField(TEXT("beatIndex"), BIdx)) LiveView.Scenario.BeatIndex = static_cast<int32>(BIdx);
        if ((*ScObj)->TryGetNumberField(TEXT("beatTotal"), BTot)) LiveView.Scenario.BeatTotal = static_cast<int32>(BTot);

        const TSharedPtr<FJsonObject>* VenueObj = nullptr;
        if ((*ScObj)->TryGetObjectField(TEXT("venue"), VenueObj) && VenueObj && (*VenueObj).IsValid())
        {
            FString VId, VName;
            if ((*VenueObj)->TryGetStringField(TEXT("id"), VId)) LiveView.Scenario.VenueId = FName(*VId);
            if ((*VenueObj)->TryGetStringField(TEXT("name"), VName)) LiveView.Scenario.VenueName = VName;
        }
        const TSharedPtr<FJsonObject>* PhaseObj = nullptr;
        if ((*ScObj)->TryGetObjectField(TEXT("phase"), PhaseObj) && PhaseObj && (*PhaseObj).IsValid())
        {
            (*PhaseObj)->TryGetStringField(TEXT("label"), LiveView.Scenario.PhaseLabel);
        }
        const TArray<TSharedPtr<FJsonValue>>* PresentArr = nullptr;
        if ((*ScObj)->TryGetArrayField(TEXT("present"), PresentArr) && PresentArr)
        {
            for (const TSharedPtr<FJsonValue>& P : *PresentArr)
            {
                FString Pid;
                if (P->TryGetString(Pid)) LiveView.Scenario.PresentIds.Add(FName(*Pid));
            }
            Meters.GuestCount = FMath::Max(6, LiveView.Scenario.PresentIds.Num());
        }
        const TSharedPtr<FJsonObject>* ChoiceObj = nullptr;
        if ((*ScObj)->TryGetObjectField(TEXT("choice"), ChoiceObj) && ChoiceObj && (*ChoiceObj).IsValid())
        {
            (*ChoiceObj)->TryGetStringField(TEXT("prompt"), LiveView.Scenario.ChoicePrompt);
            const TArray<TSharedPtr<FJsonValue>>* OptsArr = nullptr;
            if ((*ChoiceObj)->TryGetArrayField(TEXT("options"), OptsArr) && OptsArr)
            {
                for (const TSharedPtr<FJsonValue>& OV : *OptsArr)
                {
                    const TSharedPtr<FJsonObject>* OObj = nullptr;
                    if (OV->TryGetObject(OObj) && OObj && (*OObj).IsValid())
                    {
                        FKHDirectorChoiceOption Opt;
                        (*OObj)->TryGetStringField(TEXT("id"), Opt.OptionId);
                        (*OObj)->TryGetStringField(TEXT("label"), Opt.Label);
                        LiveView.Scenario.ChoiceOptions.Add(Opt);
                    }
                }
            }
        }
    }

    if (!LatestLineOverride.IsEmpty())
    {
        LiveView.LatestNarration = LatestLineOverride;
    }

    OnMetersUpdated.Broadcast(Meters);
    OnLiveViewUpdated.Broadcast(LiveView);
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
