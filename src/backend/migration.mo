import List "mo:core/List";

module {
  // Old types matching the previous List-based on-chain state
  type Classification = {
    #strong;
    #moderate;
    #highRisk;
    #neutral;
  };

  type TrendDirection = {
    #up;
    #down;
    #flat;
  };

  type InvestmentRating = {
    #buy;
    #hold;
    #sell;
  };

  type MacroCategory = {
    #geo;
    #domestic;
    #credit;
    #cost;
    #demand;
    #tech;
    #regulatory;
  };

  type Rating = {
    #positive;
    #neutral;
    #negative;
  };

  type SectorRating = {
    sector : Text;
    classification : Classification;
    trend : TrendDirection;
    score : Nat;
  };

  type StockIdea = {
    ticker : Text;
    company : Text;
    score : Nat;
    rating : InvestmentRating;
    targetPrice : Float;
  };

  type MacroSignal = {
    category : MacroCategory;
    detail : Text;
    impact : Text;
  };

  type CapAllocationTheme = {
    theme : Text;
    earningsRating : Rating;
    durationRating : Rating;
    riskRating : Rating;
    allocationRating : Rating;
  };

  type ScenarioProbabilities = {
    base : Nat;
    bull : Nat;
    bear : Nat;
  };

  type KeyDataPoint = {
    key : Text;
    value : Text;
  };

  type DailyReport = {
    id : Nat;
    timestamp : Int;
    rawText : Text;
    sectorRatings : [SectorRating];
    stockIdeas : [StockIdea];
    macroSignals : [MacroSignal];
    capThemes : [CapAllocationTheme];
    scenarioProbs : ScenarioProbabilities;
    keyDataPoints : [KeyDataPoint];
  };

  // OldActor matches the previous List-based on-chain state exactly
  type OldActor = {
    reports : List.List<DailyReport>;
    var nextReportId : Nat;
  };

  type NewActor = {
    reports : List.List<DailyReport>;
    var nextReportId : Nat;
  };

  // User requested all history cleared — return fresh empty state
  public func run(_old : OldActor) : NewActor {
    {
      reports = List.empty<DailyReport>();
      var nextReportId = 1;
    };
  };
};
