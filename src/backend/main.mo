import Int "mo:core/Int";
import List "mo:core/List";
import Migration "migration";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Time "mo:core/Time";

(with migration = Migration.run)
actor {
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

  type MacroSignalWithTimestamp = {
    category : MacroCategory;
    detail : Text;
    impact : Text;
    timestamp : Int;
    reportId : Nat;
  };

  public type DailyReportInput = {
    rawText : Text;
    sectorRatings : [SectorRating];
    stockIdeas : [StockIdea];
    macroSignals : [MacroSignal];
    capThemes : [CapAllocationTheme];
    scenarioProbs : ScenarioProbabilities;
    keyDataPoints : [KeyDataPoint];
  };

  // Simple list storage — flat growable array, no B-tree internals
  let reports = List.empty<DailyReport>();
  var nextReportId : Nat = 1;

  public shared ({ caller = _ }) func submitReport(input : DailyReportInput) : async Nat {
    let reportId = nextReportId;
    nextReportId += 1;
    let report : DailyReport = {
      id = reportId;
      timestamp = Time.now();
      rawText = input.rawText;
      sectorRatings = input.sectorRatings;
      stockIdeas = input.stockIdeas;
      macroSignals = input.macroSignals;
      capThemes = input.capThemes;
      scenarioProbs = input.scenarioProbs;
      keyDataPoints = input.keyDataPoints;
    };
    reports.add(report);
    reportId;
  };

  public query ({ caller = _ }) func getAllReports() : async [DailyReport] {
    reports.toArray().sort(func(a : DailyReport, b : DailyReport) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    });
  };

  public query ({ caller = _ }) func getReportById(id : Nat) : async ?DailyReport {
    reports.find(func(r : DailyReport) : Bool { r.id == id });
  };

  public query ({ caller = _ }) func getMostRecentReport() : async ?DailyReport {
    let sorted = reports.toArray().sort(func(a : DailyReport, b : DailyReport) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    });
    if (sorted.size() == 0) { null } else { ?sorted[0] };
  };

  public shared ({ caller = _ }) func deleteReport(id : Nat) : async Bool {
    let before = reports.size();
    let kept = reports.filter(func(r : DailyReport) : Bool { r.id != id });
    reports.clear();
    reports.append(kept);
    reports.size() < before;
  };

  public query ({ caller = _ }) func getUniqueSectors() : async [Text] {
    var sectors : [Text] = [];
    for (report in reports.values()) {
      for (rating in report.sectorRatings.vals()) {
        let alreadyAdded = sectors.find(func(s : Text) : Bool {
          Text.equal(s, rating.sector)
        });
        if (alreadyAdded == null) {
          sectors := sectors.concat([rating.sector]);
        };
      };
    };
    sectors;
  };

  public query ({ caller = _ }) func getAllStockIdeas() : async [StockIdea] {
    let ideas = List.empty<StockIdea>();
    for (report in reports.values()) {
      for (idea in report.stockIdeas.vals()) {
        ideas.add(idea);
      };
    };
    ideas.toArray();
  };

  public query ({ caller = _ }) func getAllMacroSignals() : async [MacroSignalWithTimestamp] {
    let signals = List.empty<MacroSignalWithTimestamp>();
    for (report in reports.values()) {
      for (signal in report.macroSignals.vals()) {
        signals.add({
          signal with
          timestamp = report.timestamp;
          reportId = report.id;
        });
      };
    };
    signals.toArray().sort(func(a : MacroSignalWithTimestamp, b : MacroSignalWithTimestamp) : Order.Order {
      Int.compare(b.timestamp, a.timestamp);
    });
  };

  public query ({ caller = _ }) func getReportsCount() : async Nat {
    reports.size();
  };

  public shared ({ caller = _ }) func clearAllReports() : async () {
    reports.clear();
    nextReportId := 0;
  };
};
