import { useState, useEffect } from "react";
import { PERTH_SUBURBS } from "../data/suburbs";
import { fetchSurgeData, SurgeData } from "../lib/api";
import Map from "./Map";
import { cn } from "../lib/utils";
import { format } from "date-fns";
import { MapPin, Navigation, Zap, AlertCircle, RefreshCw, Power, Car, TrendingUp, TrendingDown, Minus, Users } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Dashboard() {
  const [isOnline, setIsOnline] = useState(false);
  const [surgeData, setSurgeData] = useState<SurgeData[]>([]);
  const [selectedSuburbId, setSelectedSuburbId] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch data periodically when online
  useEffect(() => {
    let interval: NodeJS.Timeout;

    const loadData = async () => {
      setIsLoading(true);
      try {
        const data = await fetchSurgeData();
        setSurgeData(data);
        setLastUpdated(new Date());
      } catch (error) {
        console.error("Failed to fetch surge data", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (isOnline) {
      loadData();
      interval = setInterval(loadData, 30000); // Refresh every 30s
    } else {
      setSurgeData([]);
      setLastUpdated(null);
      setSelectedSuburbId(null);
    }

    return () => clearInterval(interval);
  }, [isOnline]);

  const handleDriveNow = (suburbId: string) => {
    const suburb = PERTH_SUBURBS.find((s) => s.id === suburbId);
    if (suburb) {
      // Deep link to Google Maps navigation
      const url = `https://www.google.com/maps/dir/?api=1&destination=${suburb.lat},${suburb.lng}&travelmode=driving`;
      window.open(url, "_blank");
    }
  };

  const getSurgeColorClass = (level: "low" | "medium" | "high") => {
    switch (level) {
      case "high":
        return "text-red-500 bg-red-500/10 border-red-500/20";
      case "medium":
        return "text-orange-500 bg-orange-500/10 border-orange-500/20";
      case "low":
      default:
        return "text-blue-500 bg-blue-500/10 border-blue-500/20";
    }
  };

  // Sort suburbs by surge multiplier
  const sortedSuburbs = [...PERTH_SUBURBS].map((suburb) => {
    const surge = surgeData.find((s) => s.suburbId === suburb.id);
    return {
      ...suburb,
      surgeMultiplier: surge?.surgeMultiplier || 1.0,
      demandLevel: surge?.demandLevel || "low",
      history: surge?.history || [1.0, 1.0, 1.0, 1.0, 1.0],
      trafficCondition: surge?.trafficCondition || "Light",
      demandTrend: surge?.demandTrend || "Steady",
      activeRequests: surge?.activeRequests || 0,
    };
  }).sort((a, b) => b.surgeMultiplier - a.surgeMultiplier);

  const selectedSuburb = sortedSuburbs.find((s) => s.id === selectedSuburbId);
  const highestSurge = sortedSuburbs[0];

  // Simple sparkline SVG generator
  const renderSparkline = (history: number[], color: string) => {
    const max = Math.max(...history, 3.5); // Max possible surge
    const min = 1.0;
    const range = max - min;
    const width = 40;
    const height = 16;
    
    const points = history.map((val, i) => {
      const x = (i / (history.length - 1)) * width;
      const y = height - ((val - min) / range) * height;
      return `${x},${y}`;
    }).join(" ");

    return (
      <svg width={width} height={height} className="overflow-visible">
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white font-sans overflow-hidden flex flex-col md:flex-row">
      {/* Sidebar / List View */}
      <div className="w-full md:w-96 flex-shrink-0 flex flex-col h-[50vh] md:h-screen border-b md:border-b-0 md:border-r border-white/10 bg-[#121212]/80 backdrop-blur-xl z-10">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
              SurgeRadar
            </h1>
            <p className="text-sm text-gray-400 mt-1 flex items-center gap-2">
              <MapPin className="w-4 h-4" /> Perth, WA
            </p>
          </div>
          
          {/* Online Toggle */}
          <button
            onClick={() => setIsOnline(!isOnline)}
            className={cn(
              "p-3 rounded-full transition-all duration-300 shadow-lg flex items-center justify-center",
              isOnline 
                ? "bg-green-500 text-white shadow-green-500/20" 
                : "bg-gray-800 text-gray-400 hover:bg-gray-700"
            )}
          >
            <Power className="w-6 h-6" />
          </button>
        </div>

        {/* Status Bar */}
        <div className="px-6 py-3 bg-black/40 border-b border-white/5 flex items-center justify-between text-xs font-medium">
          <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full", isOnline ? "bg-green-500 animate-pulse" : "bg-gray-600")} />
            <span className={isOnline ? "text-green-400" : "text-gray-500"}>
              {isOnline ? "ONLINE" : "OFFLINE"}
            </span>
          </div>
          {isOnline && lastUpdated && (
            <div className="flex items-center gap-1.5 text-gray-400">
              <RefreshCw className={cn("w-3 h-3", isLoading && "animate-spin")} />
              {format(lastUpdated, "HH:mm:ss")}
            </div>
          )}
        </div>

        {/* Suburb List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {!isOnline ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-500">
              <Power className="w-12 h-12 mb-4 opacity-20" />
              <p className="text-lg font-medium text-gray-300">Go online to see surge zones</p>
              <p className="text-sm mt-2">Connect to the network to receive real-time demand data across Perth.</p>
            </div>
          ) : (
            <AnimatePresence>
              {sortedSuburbs.map((suburb, index) => (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  key={suburb.id}
                  onClick={() => setSelectedSuburbId(suburb.id)}
                  className={cn(
                    "p-4 rounded-xl border cursor-pointer transition-all duration-200",
                    selectedSuburbId === suburb.id
                      ? "bg-white/10 border-white/20 shadow-lg"
                      : "bg-black/20 border-white/5 hover:bg-white/5",
                    suburb.surgeMultiplier > 1.0 && selectedSuburbId !== suburb.id && "border-l-2",
                    suburb.surgeMultiplier > 2.0 ? "border-l-red-500" : suburb.surgeMultiplier > 1.3 ? "border-l-orange-500" : ""
                  )}
                >
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-semibold text-gray-100">{suburb.name}</h3>
                      <p className="text-xs text-gray-400 mt-1">Est. Base: ${suburb.baseEarnings}</p>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      {suburb.history && suburb.history.some(h => h > 1.0) && (
                        <div className="hidden md:block opacity-60">
                          {renderSparkline(
                            suburb.history, 
                            suburb.demandLevel === "high" ? "#ef4444" : 
                            suburb.demandLevel === "medium" ? "#f97316" : "#3b82f6"
                          )}
                        </div>
                      )}
                      
                      {suburb.surgeMultiplier > 1.0 ? (
                        <div className={cn(
                          "px-3 py-1.5 rounded-lg border font-mono font-bold text-sm flex items-center gap-1.5",
                          getSurgeColorClass(suburb.demandLevel)
                        )}>
                          <Zap className="w-3.5 h-3.5" />
                          {suburb.surgeMultiplier.toFixed(1)}x
                        </div>
                      ) : (
                        <div className="px-3 py-1.5 rounded-lg bg-gray-800/50 text-gray-500 font-mono text-sm">
                          1.0x
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>

      {/* Map Area */}
      <div className="flex-1 relative h-[50vh] md:h-screen bg-[#050505] p-2 md:p-4">
        <Map 
          surgeData={surgeData} 
          selectedSuburbId={selectedSuburbId} 
          onSelectSuburb={setSelectedSuburbId} 
        />
        
        {/* Floating Action Panel */}
        <AnimatePresence>
          {isOnline && (selectedSuburb || highestSurge) && (
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.95 }}
              className="absolute bottom-6 left-1/2 -translate-x-1/2 w-[90%] md:w-[400px] bg-[#1a1a1a]/90 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-[1000]"
            >
              <div className="p-6">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <p className="text-sm text-gray-400 font-medium mb-1 uppercase tracking-wider">
                      {selectedSuburb ? "Selected Zone" : "Highest Demand"}
                    </p>
                    <h2 className="text-2xl font-bold text-white">
                      {(selectedSuburb || highestSurge).name}
                    </h2>
                  </div>
                  
                  {((selectedSuburb || highestSurge).surgeMultiplier > 1.0) && (
                    <div className={cn(
                      "flex items-center gap-2 px-4 py-2 rounded-xl border font-bold text-lg",
                      getSurgeColorClass((selectedSuburb || highestSurge).demandLevel)
                    )}>
                      <Zap className="w-5 h-5" />
                      {(selectedSuburb || highestSurge).surgeMultiplier.toFixed(1)}x
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-black/40 rounded-2xl p-3 border border-white/5">
                    <p className="text-xs text-gray-500 mb-1">Est. Earnings</p>
                    <p className="text-xl font-bold text-green-400">
                      ${((selectedSuburb || highestSurge).baseEarnings * (selectedSuburb || highestSurge).surgeMultiplier).toFixed(2)}
                    </p>
                  </div>
                  <div className="bg-black/40 rounded-2xl p-3 border border-white/5">
                    <p className="text-xs text-gray-500 mb-1">Traffic</p>
                    <p className="text-lg font-semibold capitalize text-gray-200 flex items-center gap-2">
                      <Car className="w-4 h-4 text-gray-400" />
                      {(selectedSuburb || highestSurge).trafficCondition}
                    </p>
                  </div>
                  <div className="bg-black/40 rounded-2xl p-3 border border-white/5">
                    <p className="text-xs text-gray-500 mb-1">Active Requests</p>
                    <p className="text-lg font-semibold capitalize text-gray-200 flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-400" />
                      {(selectedSuburb || highestSurge).activeRequests}
                    </p>
                  </div>
                  <div className="bg-black/40 rounded-2xl p-3 border border-white/5">
                    <p className="text-xs text-gray-500 mb-1">Trend</p>
                    <p className="text-lg font-semibold capitalize text-gray-200 flex items-center gap-2">
                      {(selectedSuburb || highestSurge).demandTrend === "Rising" ? <TrendingUp className="w-4 h-4 text-red-400" /> :
                       (selectedSuburb || highestSurge).demandTrend === "Falling" ? <TrendingDown className="w-4 h-4 text-blue-400" /> :
                       <Minus className="w-4 h-4 text-gray-400" />}
                      {(selectedSuburb || highestSurge).demandTrend}
                    </p>
                  </div>
                </div>

                {((selectedSuburb || highestSurge).surgeMultiplier > 1.0) ? (
                  <button 
                    onClick={() => handleDriveNow((selectedSuburb || highestSurge).id)}
                    className="w-full py-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-lg shadow-lg shadow-blue-500/25 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
                  >
                    <Navigation className="w-5 h-5" />
                    Drive Now
                  </button>
                ) : (
                  <div className="w-full py-4 rounded-2xl bg-gray-800 text-gray-400 font-bold text-lg flex items-center justify-center gap-2 border border-white/5">
                    <AlertCircle className="w-5 h-5" />
                    Get Ready
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
