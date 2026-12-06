#include "KnightHouseLocalLLMClient.h"
#include "HttpModule.h"
#include "Interfaces/IHttpResponse.h"
#include "Dom/JsonObject.h"
#include "Serialization/JsonSerializer.h"
#include "Serialization/JsonWriter.h"

void UKnightHouseLocalLLMClient::RequestNpcDialogue(
    FName CharacterId,
    const FString& PlayerLine,
    const FKHCharacterState& CharState,
    const FKHHouseMeters& HouseMeters)
{
    TSharedRef<IHttpRequest, ESPMode::ThreadSafe> Req = FHttpModule::Get().CreateRequest();
    Req->SetURL(EndpointUrl);
    Req->SetVerb(TEXT("POST"));
    Req->SetHeader(TEXT("Content-Type"), TEXT("application/json"));

    const FString RecentMems = CharState.Memories.Num() > 0
        ? FString::Join(CharState.Memories, TEXT(" | "))
        : TEXT("Just arrived at Friday night pre-game at 14431 Stamford Cir.");

    const FString SystemPrompt = FString::Printf(
        TEXT("You are %s at a UCF college house party at 14431 Stamford Cir (University Estates, East Orlando). ")
        TEXT("Current mood: %s (Trust=%d, Loyalty=%d, Drama=%d). House meters: KelseyPatience=%d, HouseHeat=%d, PartyEnergy=%d. ")
        TEXT("Recent memories: %s. Reply naturally in 1-2 short spoken sentences for MetaHuman voice & lip-sync."),
        *CharState.DisplayName,
        *CharState.Mood,
        CharState.Trust,
        CharState.Loyalty,
        CharState.Drama,
        HouseMeters.KelseyPatience,
        HouseMeters.HouseHeat,
        HouseMeters.PartyEnergy,
        *RecentMems);

    TSharedPtr<FJsonObject> RootObj = MakeShared<FJsonObject>();
    RootObj->SetStringField(TEXT("model"), ModelName);
    RootObj->SetBoolField(TEXT("stream"), false);

    TArray<TSharedPtr<FJsonValue>> Messages;
    auto MakeMsg = [](const FString& Role, const FString& Content) {
        TSharedPtr<FJsonObject> Obj = MakeShared<FJsonObject>();
        Obj->SetStringField(TEXT("role"), Role);
        Obj->SetStringField(TEXT("content"), Content);
        return MakeShared<FJsonValueObject>(Obj);
    };
    Messages.Add(MakeMsg(TEXT("system"), SystemPrompt));
    Messages.Add(MakeMsg(TEXT("user"), PlayerLine));
    RootObj->SetArrayField(TEXT("messages"), Messages);

    FString Body;
    TSharedRef<TJsonWriter<>> Writer = TJsonWriterFactory<>::Create(&Body);
    FJsonSerializer::Serialize(RootObj.ToSharedRef(), Writer);
    Req->SetContentAsString(Body);

    Req->OnProcessRequestComplete().BindUObject(
        this,
        &UKnightHouseLocalLLMClient::HandleHttpComplete,
        CharacterId);
    Req->ProcessRequest();
}

void UKnightHouseLocalLLMClient::HandleHttpComplete(
    FHttpRequestPtr Request,
    FHttpResponsePtr Response,
    bool bWasSuccessful,
    FName CharacterId)
{
    FString Reply = TEXT("Hold up—the music in the living room is loud, say that again!");
    if (bWasSuccessful && Response.IsValid() && EHttpResponseCodes::IsOk(Response->GetResponseCode()))
    {
        TSharedPtr<FJsonObject> Json;
        TSharedRef<TJsonReader<>> Reader = TJsonReaderFactory<>::Create(Response->GetContentAsString());
        if (FJsonSerializer::Deserialize(Reader, Json) && Json.IsValid())
        {
            const TSharedPtr<FJsonObject>* MsgObj = nullptr;
            if (Json->TryGetObjectField(TEXT("message"), MsgObj) && MsgObj && (*MsgObj).IsValid())
            {
                FString Content;
                if ((*MsgObj)->TryGetStringField(TEXT("content"), Content) && !Content.IsEmpty())
                {
                    Reply = Content.TrimStartAndEnd();
                }
            }
        }
    }
    OnNpcReplyReady.Broadcast(CharacterId, Reply);
}
