import Int "mo:core/Int";
import List "mo:core/List";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Order "mo:core/Order";
import Set "mo:core/Set";
import Text "mo:core/Text";
import Time "mo:core/Time";

actor {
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

  type MacroSignalWithTimestamp = {
    category : MacroCategory;
    detail : Text;
    impact : Text;
    timestamp : Int;
    reportId : Nat;
  };

  func compareByTimestamp(a : DailyReport, b : DailyReport) : Order.Order {
    Int.compare(b.timestamp, a.timestamp);
  };

  func compareSignalByTimestamp(a : MacroSignalWithTimestamp, b : MacroSignalWithTimestamp) : Order.Order {
    Int.compare(b.timestamp, a.timestamp);
  };

  var nextReportId = 1;

  let reports = Map.empty<Nat, DailyReport>();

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

    reports.add(reportId, report);
    reportId;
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

  public query ({ caller = _ }) func getAllReports() : async [DailyReport] {
    reports.values().toArray().sort(compareByTimestamp);
  };

  public query ({ caller = _ }) func getReportById(id : Nat) : async ?DailyReport {
    reports.get(id);
  };

  public query ({ caller = _ }) func getMostRecentReport() : async ?DailyReport {
    let allReports = reports.values().toArray().sort(compareByTimestamp);
    if (allReports.size() == 0) {
      null;
    } else {
      ?allReports[0];
    };
  };

  public shared ({ caller = _ }) func deleteReport(id : Nat) : async Bool {
    if (reports.containsKey(id)) {
      reports.remove(id);
      true;
    } else {
      false;
    };
  };

  public query ({ caller = _ }) func getUniqueSectors() : async [Text] {
    let sectorSet = Set.empty<Text>();
    for (report in reports.values()) {
      for (rating in report.sectorRatings.vals()) {
        sectorSet.add(rating.sector);
      };
    };
    sectorSet.toArray();
  };

  public query ({ caller = _ }) func getAllStockIdeas() : async [StockIdea] {
    let ideasList = List.empty<StockIdea>();
    for (report in reports.values()) {
      for (idea in report.stockIdeas.vals()) {
        ideasList.add(idea);
      };
    };
    ideasList.toArray();
  };

  public query ({ caller = _ }) func getAllMacroSignals() : async [MacroSignalWithTimestamp] {
    let signalsList = List.empty<MacroSignalWithTimestamp>();
    for (report in reports.values()) {
      for (signal in report.macroSignals.vals()) {
        signalsList.add({
          signal with
          timestamp = report.timestamp;
          reportId = report.id;
        });
      };
    };
    signalsList.toArray().sort(compareSignalByTimestamp);
  };

  public query ({ caller = _ }) func getReportsCount() : async Nat {
    reports.size();
  };
};
