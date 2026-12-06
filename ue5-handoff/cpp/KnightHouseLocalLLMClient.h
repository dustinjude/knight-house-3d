#pragma once

#include "CoreMinimal.h"
#include "Subsystems/GameInstanceSubsystem.h"
#include "Interfaces/IHttpRequest.h"
#include "KnightHouseTypes.h"
#include "KnightHouseLocalLLMClient.generated.h"

DECLARE_DYNAMIC_MULTICAST_DELEGATE_TwoParams(FKHOnNpcReplyReady, FName, CharacterId, const FString&, ReplyText);

/**
 * Local LLM NPC Brain for Mac M5 Max (128 GB Unified Memory) running Ollama / llama.cpp.
 * Zero cloud API bills — sends a character's live DT_Cast36 persona, recent memories,
 * and 14431 Stamford Cir meters to http://127.0.0.1:11434/api/chat and broadcasts
 * an unscripted in-character response ready for local TTS + MetaHuman Audio2Face lip-sync!
 */
UCLASS(BlueprintType)
class UKnightHouseLocalLLMClient : public UGameInstanceSubsystem
{
    GENERATED_BODY()

public:
    /** Local Ollama / llama.cpp endpoint on Mac M5 Max */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|LocalLLM")
    FString EndpointUrl = TEXT("http://127.0.0.1:11434/api/chat");

    /** Recommended 128 GB M5 Max model (e.g. llama3.3:70b-instruct-q4_K_M or qwen2.5:32b) */
    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|LocalLLM")
    FString ModelName = TEXT("llama3.3:70b-instruct-q4_K_M");

    /** Ask any of the 36 MetaHuman NPCs an unscripted question with full live house context */
    UFUNCTION(BlueprintCallable, Category = "KnightHouse|LocalLLM")
    void RequestNpcDialogue(
        FName CharacterId,
        const FString& PlayerLine,
        const FKHCharacterState& CharState,
        const FKHHouseMeters& HouseMeters);

    /** Fires asynchronously on the GameThread when the local M5 Max LLM returns the NPC's reply */
    UPROPERTY(BlueprintAssignable, Category = "KnightHouse|LocalLLM")
    FKHOnNpcReplyReady OnNpcReplyReady;

private:
    void HandleHttpComplete(FHttpRequestPtr Request, FHttpResponsePtr Response, bool bWasSuccessful, FName CharacterId);
};
