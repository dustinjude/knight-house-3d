#pragma once

#include "CoreMinimal.h"
#include "Engine/DataTable.h"
#include "KnightHouseTypes.generated.h"

UENUM(BlueprintType)
enum class EKHGroupType : uint8
{
    MainHouseCrew UMETA(DisplayName = "Main House Crew"),
    DustinOtherGroup UMETA(DisplayName = "Dustin's Other Friend Group")
};

UENUM(BlueprintType)
enum class EKHRippleEvent : uint8
{
    None,
    KelseyHouseWarning,
    CrowdSurge,
    CrossGroupClash,
    SpontaneousRoadTrip,
    GrizzlyChaos
};

/** Row struct matching ue5-handoff/data/DT_Cast36.json */
USTRUCT(BlueprintType)
struct FKHCharacterRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString DisplayName;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString Species = TEXT("human");

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString Group = TEXT("main_house_crew");

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString SecondaryGroups;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    bool bIsPlayer = false;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    bool bIsOwner = false;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    bool bIsResident = false;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    int32 BedroomNumber = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString FamilyLinks;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString Archetype;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    int32 RecklessLevel = 60;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    int32 LoyaltyBaseline = 75;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    int32 HousePatienceBaseline = 75;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString MetaHumanPreset;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString Notes;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString Lore;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString Tags;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString TextStyle;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Cast")
    FString FriendLinks;
};

/** Row struct matching ue5-handoff/data/DT_Venues33.json */
USTRUCT(BlueprintType)
struct FKHVenueRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Venue")
    FString DisplayName;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Venue")
    FString Kind;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Venue")
    FString Area;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Venue")
    FString UeLevel;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Venue")
    FString Spots;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Venue")
    FString PalettePrimary;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Venue")
    FString PaletteSecondary;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Venue")
    FString BackdropImage;
};

/** Row struct matching ue5-handoff/data/DT_Scenarios42.json */
USTRUCT(BlueprintType)
struct FKHScenarioPackRow : public FTableRowBase
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Scenario")
    FString Title;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Scenario")
    FString Kind;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Scenario")
    FName VenueId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Scenario")
    FString UeLevel;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Scenario")
    bool bHosted = false;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Scenario")
    int32 BeatCount = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Scenario")
    int32 ChoiceCount = 0;
};

/** Live mutable relationship state for each of the 36 UCF characters */
USTRUCT(BlueprintType)
struct FKHCharacterState
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|State")
    FName CharacterId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|State")
    FString DisplayName;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|State")
    FString Group;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|State")
    TArray<FName> SisterIds;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|State")
    int32 Trust = 75;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|State")
    int32 Loyalty = 75;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|State")
    int32 Drama = 12;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|State")
    FString Mood = TEXT("chill");

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|State")
    TArray<FString> Memories;
};

/** House-wide meters for Knight House (2012-13 Consequence Director + Legacy fields) */
USTRUCT(BlueprintType)
struct FKHHouseMeters
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Meters")
    int32 KelseyPatience = 82;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Meters")
    int32 HouseHeat = 18;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Meters")
    int32 PartyEnergy = 42;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Meters")
    int32 CampusRep = 55;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Meters")
    int32 Mess = 15;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Meters")
    int32 Drama = 12;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Meters")
    int32 GrizzlyChaos = 15;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Meters")
    int32 GuestCount = 12;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Meters")
    bool bCrossGroupPresent = false;
};

/** Live choice option streamed from /api/stream or /api/state */
USTRUCT(BlueprintType)
struct FKHDirectorChoiceOption
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString OptionId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString Label;
};

/** Active night state hydrated from the Consequence Director JSON view */
USTRUCT(BlueprintType)
struct FKHDirectorScenarioView
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    bool bActive = false;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FName ScenarioId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString Title;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FName VenueId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString VenueName;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString PhaseLabel;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    int32 BeatIndex = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    int32 BeatTotal = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    TArray<FName> PresentIds;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString ChoicePrompt;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    TArray<FKHDirectorChoiceOption> ChoiceOptions;
};

/** Full snapshot of the Consequence Director view for Blueprint HUD & level streaming */
USTRUCT(BlueprintType)
struct FKHDirectorLiveView
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FName PlayerId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString PlayerName;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString DateIso;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString DateLabel;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString TimeLabel;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    int32 MinutesOfDay = 1020;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FString LatestNarration;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|DirectorLive")
    FKHDirectorScenarioView Scenario;
};

/** Consequence mutation payload from any dialogue choice or room activity */
USTRUCT(BlueprintType)
struct FKHActionOutcome
{
    GENERATED_BODY()

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    FName TargetCharacterId;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    FString DialogueResponse;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    int32 TrustDelta = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    int32 LoyaltyDelta = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    int32 DramaDelta = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    int32 HouseHeatDelta = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    int32 PartyEnergyDelta = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    int32 CampusRepDelta = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    int32 GuestDelta = 0;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    bool bSetsCrossGroup = false;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    bool bClearsClutter = false;

    UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "KnightHouse|Outcome")
    EKHRippleEvent RippleEvent = EKHRippleEvent::None;
};
