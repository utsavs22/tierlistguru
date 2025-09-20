import React, { useState, useRef } from "react";
import type { DragEvent } from "react";
import { Plus, X, Upload, Edit2, Trash2, GripVertical } from "lucide-react";

// Types
interface TierItem {
  id: string;
  type: "image" | "text";
  content: string;
  name?: string;
}

interface Tier {
  id: string;
  name: string;
  color: string;
  items: TierItem[];
  description?: string;
}

// Utility function to generate unique IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Default tier colors
const defaultColors = [
  "#ff4757",
  "#ff6b6b",
  "#ff9f43",
  "#ffa502",
  "#2ed573",
  "#70a1ff",
  "#5352ed",
  "#a4b0be",
  "#57606f",
  "#2f3542",
];

const TierList: React.FC = () => {
  const [tiers, setTiers] = useState<Tier[]>([
    {
      id: "1",
      name: "Chef's Kiss",
      color: "#FFD700",
      items: [],
    },
    {
      id: "2",
      name: "Delicious",
      color: "#32CD32",
      items: [],
    },
    {
      id: "3",
      name: "Just Right",
      color: "#ADD8E6",
      items: [],
    },
    {
      id: "4",
      name: "Needs Salt",
      color: "#FFA500",
      items: [],
    },
    {
      id: "5",
      name: "Hard Pass",
      color: "#FF0000",
      items: [],
    },
  ]);

  const [itemPool, setItemPool] = useState<TierItem[]>([]);
  const [draggedItem, setDraggedItem] = useState<{
    item: TierItem;
    source: string;
  } | null>(null);
  const [editingTier, setEditingTier] = useState<string | null>(null);
  const [newTierName, setNewTierName] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Image upload handler
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const newItem: TierItem = {
            id: generateId(),
            type: "image",
            content: e.target?.result as string,
            name: file.name.split(".")[0],
          };
          setItemPool((prev) => [...prev, newItem]);
        };
        reader.readAsDataURL(file);
      }
    });

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Add text item
  const addTextItem = () => {
    const text = prompt("Enter movie title:");
    if (text) {
      const newItem: TierItem = {
        id: generateId(),
        type: "text",
        content: text,
      };
      setItemPool((prev) => [...prev, newItem]);
    }
  };

  // Drag handlers
  const handleDragStart = (e: DragEvent, item: TierItem, source: string) => {
    setDraggedItem({ item, source });
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  const handleDrop = (e: DragEvent, targetTierId?: string) => {
    e.preventDefault();

    if (!draggedItem) return;

    const { item, source } = draggedItem;

    if (targetTierId) {
      // Dropping on a tier
      setTiers((prev) =>
        prev.map((tier) => {
          if (tier.id === targetTierId) {
            return { ...tier, items: [...tier.items, item] };
          }
          // Remove from source tier if it was in one
          if (
            source.startsWith("tier-") &&
            tier.id === source.replace("tier-", "")
          ) {
            return {
              ...tier,
              items: tier.items.filter((i) => i.id !== item.id),
            };
          }
          return tier;
        })
      );

      // Remove from item pool if it was there
      if (source === "pool") {
        setItemPool((prev) => prev.filter((i) => i.id !== item.id));
      }
    } else {
      // Dropping back to pool
      if (source.startsWith("tier-")) {
        const sourceTierId = source.replace("tier-", "");
        setTiers((prev) =>
          prev.map((tier) => {
            if (tier.id === sourceTierId) {
              return {
                ...tier,
                items: tier.items.filter((i) => i.id !== item.id),
              };
            }
            return tier;
          })
        );
        setItemPool((prev) => [...prev, item]);
      }
    }

    setDraggedItem(null);
  };

  // Tier management
  const addTier = () => {
    const name = prompt("Enter tier name:");
    if (name) {
      const newTier: Tier = {
        id: generateId(),
        name,
        color: defaultColors[tiers.length % defaultColors.length],
        items: [],
        description: "Scene quality level",
      };
      setTiers((prev) => [...prev, newTier]);
    }
  };

  const deleteTier = (tierId: string) => {
    const tierToDelete = tiers.find((t) => t.id === tierId);
    if (tierToDelete && tierToDelete.items.length > 0) {
      // Move items back to pool
      setItemPool((prev) => [...prev, ...tierToDelete.items]);
    }
    setTiers((prev) => prev.filter((t) => t.id !== tierId));
  };

  const updateTierName = (tierId: string, name: string) => {
    setTiers((prev) =>
      prev.map((tier) => (tier.id === tierId ? { ...tier, name } : tier))
    );
    setEditingTier(null);
    setNewTierName("");
  };

  const updateTierColor = (tierId: string, color: string) => {
    setTiers((prev) =>
      prev.map((tier) => (tier.id === tierId ? { ...tier, color } : tier))
    );
  };

  const moveTier = (tierId: string, direction: "up" | "down") => {
    const currentIndex = tiers.findIndex((t) => t.id === tierId);
    if (currentIndex === -1) return;

    const newIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= tiers.length) return;

    const newTiers = [...tiers];
    [newTiers[currentIndex], newTiers[newIndex]] = [
      newTiers[newIndex],
      newTiers[currentIndex],
    ];
    setTiers(newTiers);
  };

  const removeItem = (itemId: string) => {
    setItemPool((prev) => prev.filter((item) => item.id !== itemId));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 relative overflow-hidden">
      {/* Cool Background Effects */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-400/20 via-transparent to-transparent"></div>
      <div
        className="absolute inset-0 bg-[conic-gradient(from_90deg_at_50%_50%,_var(--tw-gradient-stops))] from-transparent via-blue-500/5 to-transparent animate-spin"
        style={{ animationDuration: "120s" }}
      ></div>
      <div className="absolute top-0 -left-4 w-96 h-96 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
      <div
        className="absolute top-0 -right-4 w-96 h-96 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"
        style={{ animationDelay: "2s" }}
      ></div>
      <div
        className="absolute -bottom-8 left-20 w-96 h-96 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"
        style={{ animationDelay: "4s" }}
      ></div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.1)_1px,transparent_1px)] bg-[size:50px_50px]"></div>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        <header className="mb-8 text-center">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent mb-4 tracking-wide">
            MCU 55TH MINUTE TIER LIST
          </h1>
          <p className="text-gray-300 text-lg font-medium">
            Ranking the coolest scenes at exactly 55 minutes into every MCU
            movie
          </p>
          <div className="w-32 h-1 bg-gradient-to-r from-cyan-400 to-purple-400 mx-auto mt-4 rounded-full"></div>
        </header>

        <div className="flex flex-col lg:flex-row gap-5">
          {/* Tiers Section */}
          <div className="flex-1 mb-8 lg:mb-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-white bg-gradient-to-r from-cyan-400 to-purple-400 bg-clip-text text-transparent">
                MCU SCENE RANKINGS
              </h2>
              <button
                onClick={addTier}
                className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/25 border border-purple-400/30"
              >
                <Plus className="w-5 h-5" />
                Add Tier
              </button>
            </div>

            <div className="space-y-3">
              {tiers.map((tier, index) => (
                <div
                  key={tier.id}
                  className="flex items-stretch bg-slate-800/50 backdrop-blur-sm rounded-2xl shadow-2xl overflow-hidden border border-slate-700/50 hover:border-purple-500/30 transition-all duration-300"
                >
                  {/* Tier Header */}
                  <div
                    className="flex-shrink-0 w-52 p-5 flex items-center justify-between text-white font-bold text-lg relative overflow-hidden"
                    style={{
                      background: `linear-gradient(135deg, ${tier.color}ee, ${tier.color}cc)`,
                      boxShadow: `inset 0 0 20px ${tier.color}30`,
                    }}
                  >
                    {/* Tier header shine effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -skew-x-12 transform translate-x-full group-hover:translate-x-[-200%] transition-transform duration-1000"></div>

                    <div className="flex-1 relative z-10">
                      {editingTier === tier.id ? (
                        <input
                          type="text"
                          value={newTierName}
                          onChange={(e) => setNewTierName(e.target.value)}
                          onBlur={() => updateTierName(tier.id, newTierName)}
                          onKeyPress={(e) =>
                            e.key === "Enter" &&
                            updateTierName(tier.id, newTierName)
                          }
                          className="bg-transparent border-b-2 border-white/50 text-white placeholder-gray-200 focus:outline-none w-full focus:border-white transition-colors"
                          autoFocus
                        />
                      ) : (
                        <span className="drop-shadow-lg">{tier.name}</span>
                      )}
                      {tier.description && (
                        <div className="text-sm opacity-90 font-normal mt-1 drop-shadow">
                          {tier.description}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 ml-3 relative z-10">
                      <input
                        type="color"
                        value={tier.color}
                        onChange={(e) =>
                          updateTierColor(tier.id, e.target.value)
                        }
                        className="w-7 h-7 rounded-lg cursor-pointer border-2 border-white/30 hover:border-white/60 transition-colors"
                      />
                      <button 
                        onClick={() => {
                          setEditingTier(tier.id);
                          setNewTierName(tier.name);
                        }}
                        className="hover:bg-white/20 p-2 rounded-lg transition-all duration-200 hover:scale-110"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <div className="flex flex-col gap-1">
                        <button
                          onClick={() => moveTier(tier.id, "up")}
                          disabled={index === 0}
                          className="hover:bg-white/20 p-1.5 rounded-md transition-all duration-200 disabled:opacity-50 hover:scale-110"
                        >
                          <GripVertical className="w-3 h-3 rotate-90" />
                        </button>
                        <button
                          onClick={() => moveTier(tier.id, "down")}
                          disabled={index === tiers.length - 1}
                          className="hover:bg-white/20 p-1.5 rounded-md transition-all duration-200 disabled:opacity-50 hover:scale-110"
                        >
                          <GripVertical className="w-3 h-3 -rotate-90" />
                        </button>
                      </div>
                      <button
                        onClick={() => deleteTier(tier.id)}
                        className="hover:bg-red-600/80 p-2 rounded-lg transition-all duration-200 hover:scale-110"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Tier Items Drop Zone */}
                  <div
                    className="flex-1 min-h-24 p-5 flex flex-wrap gap-3 items-center bg-slate-800/30 backdrop-blur-sm border-2 border-dashed border-slate-600/50 transition-all duration-300 relative overflow-hidden"
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, tier.id)}
                    style={{
                      borderColor: draggedItem ? `${tier.color}80` : "#475569",
                      backgroundColor: draggedItem
                        ? `${tier.color}15`
                        : "rgba(15, 23, 42, 0.3)",
                      boxShadow: draggedItem
                        ? `inset 0 0 30px ${tier.color}20`
                        : "none",
                    }}
                  >
                    {/* Animated background pattern */}
                    <div className="absolute inset-0 opacity-5">
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[length:20px_20px]"></div>
                    </div>

                    {tier.items.length === 0 ? (
                      <span className="text-slate-400 italic font-medium relative z-10">
                        Drop MCU scenes here
                      </span>
                    ) : (
                      tier.items.map((item) => (
                        <div
                          key={item.id}
                          draggable
                          onDragStart={(e) =>
                            handleDragStart(e, item, `tier-${tier.id}`)
                          }
                          className="relative group cursor-move hover:scale-110 transition-all duration-300 transform-gpu"
                        >
                          {item.type === "image" ? (
                            <img
                              src={item.content}
                              alt={item.name || "Tier item"}
                              className="w-16 h-16 object-cover rounded-xl border-2 border-slate-300/30 shadow-lg hover:shadow-xl hover:shadow-purple-500/30 hover:border-purple-400/50 transition-all duration-300"
                              title={item.name}
                            />
                          ) : (
                            <div className="w-16 h-16 bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-slate-300/30 rounded-xl flex items-center justify-center text-xs font-bold text-white shadow-lg hover:shadow-xl hover:shadow-purple-500/30 hover:border-purple-400/50 transition-all duration-300 hover:from-slate-600 hover:to-slate-700">
                              {item.content.length > 8
                                ? `${item.content.slice(0, 8)}...`
                                : item.content}
                            </div>
                          )}
                          {/* Glowing effect on hover */}
                          <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-400/0 via-purple-400/0 to-pink-400/0 group-hover:from-cyan-400/20 group-hover:via-purple-400/20 group-hover:to-pink-400/20 transition-all duration-300"></div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Item Pool Section */}
          <div className="w-full lg:w-96 xl:w-[28rem] flex-shrink-0 bg-slate-800/50 backdrop-blur-md rounded-2xl p-4">
            {/* Background effects */}

            <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/5 via-purple-500/5 to-pink-500/5"></div>
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full filter blur-3xl"></div>

            <div
              className="min-h-36 p-5 border-2 border-dashed border-slate-600/50 rounded-xl flex flex-wrap gap-4 items-start bg-slate-900/30 backdrop-blur-sm relative overflow-hidden transition-all duration-300"
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e)}
              style={{
                borderColor:
                  draggedItem && !draggedItem.source.startsWith("tier-")
                    ? "#06b6d4"
                    : "#475569",
                backgroundColor:
                  draggedItem && !draggedItem.source.startsWith("tier-")
                    ? "rgba(6, 182, 212, 0.1)"
                    : "rgba(15, 23, 42, 0.3)",
              }}
            >
              {/* Animated grid pattern */}

              <div className="absolute inset-0 opacity-10">
                <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.3)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
              </div>

              {itemPool.length === 0 ? (
                <div className="w-full text-center text-slate-400 py-12 relative z-10">
                  <div className="text-6xl mb-4 opacity-30">🎬</div>
                  <p className="text-lg font-medium">
                    No MCU scenes uploaded yet!
                  </p>
                  <p className="text-sm opacity-80 mt-2">
                    Upload your 55th minute screenshots to start ranking the
                    coolest MCU moments
                  </p>
                </div>
              ) : (
                itemPool.map((item) => (
                  <div key={item.id} className="relative group">
                    <div
                      draggable
                      onDragStart={(e) => handleDragStart(e, item, "pool")}
                      className="cursor-move hover:scale-110 transition-all duration-300 transform-gpu relative"
                    >
                      {item.type === "image" ? (
                        <img
                          src={item.content}
                          alt={item.name || "Pool item"}
                          className="w-20 h-20 object-cover rounded-xl border-2 border-slate-300/30 shadow-lg hover:shadow-xl hover:shadow-cyan-500/30 hover:border-cyan-400/50 transition-all duration-300"
                          title={item.name}
                        />
                      ) : (
                        <div className="w-20 h-20 bg-gradient-to-br from-slate-700 to-slate-800 border-2 border-slate-300/30 rounded-xl flex items-center justify-center text-sm font-bold text-white shadow-lg hover:shadow-xl hover:shadow-cyan-500/30 hover:border-cyan-400/50 transition-all duration-300 p-2 hover:from-slate-600 hover:to-slate-700">
                          {item.content.length > 10
                            ? `${item.content.slice(0, 10)}...`
                            : item.content}
                        </div>
                      )}
                      {/* Glowing hover effect */}
                      <div className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-400/0 via-purple-400/0 to-pink-400/0 group-hover:from-cyan-400/20 group-hover:via-purple-400/20 group-hover:to-pink-400/20 transition-all duration-300"></div>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="absolute -top-2 -right-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-full w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:from-red-600 hover:to-red-700 shadow-lg hover:scale-110"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))
              )}
            </div>
            <div className="flex items-center justify-between mb-6 relative z-10">
              <div className="flex gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center gap-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-cyan-500/25 border border-cyan-400/30"
                >
                  <Upload className="w-5 h-5" />
                  Upload Screenshots
                </button>
                <button
                  onClick={addTextItem}
                  className="flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/25 border border-purple-400/30"
                >
                  <Plus className="w-5 h-5" />
                  Add Movie Title
                </button>
              </div>
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-slate-400 relative z-10">
          <div className="bg-slate-800/30 backdrop-blur-sm rounded-xl p-6 border border-slate-700/30">
            <p className="text-lg font-medium mb-2">
              🎬 Rank the MCU's 55th Minute Magic 🎬
            </p>
            <p className="opacity-80">
              Drag and drop screenshots between tiers to rank the coolest scenes
              at exactly 55 minutes!
            </p>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default TierList;
