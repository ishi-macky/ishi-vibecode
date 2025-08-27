import React, { useState, useEffect, useCallback } from 'react';
import { Sword, Shield, Zap, Target, Plus, Check, X } from 'lucide-react';

const TaskDefenseGame = () => {
  const [tasks, setTasks] = useState([]);
  const [attackers, setAttackers] = useState([]);
  const [enemies, setEnemies] = useState([]);
  const [gameState, setGameState] = useState({
    playerHealth: 100,
    enemyCastle: 100,
    wave: 1,
    score: 0,
    isPlaying: false
  });
  const [newTask, setNewTask] = useState({ title: '', difficulty: 'small' });

  // タスクの難易度別設定
  const taskTypes = {
    small: { name: '小タスク', color: '#4ade80', attackerType: 'archer' },
    medium: { name: '中タスク', color: '#facc15', attackerType: 'warrior' },
    large: { name: '大タスク', color: '#f87171', attackerType: 'mage' }
  };

  // 攻撃ユニットタイプ
  const attackerTypes = {
    archer: { icon: Target, name: '弓兵', attack: 15, speed: 2, color: '#16a34a', health: 30 },
    warrior: { icon: Sword, name: '戦士', attack: 25, speed: 1.5, color: '#2563eb', health: 50 },
    mage: { icon: Zap, name: '魔法使い', attack: 35, speed: 1, color: '#9333ea', health: 25 }
  };

  // 敵タイプ
  const enemyTypes = {
    laziness: { 
      name: '怠惰', 
      health: 30, 
      speed: 1.5, 
      emoji: '😴',
      color: 'linear-gradient(to bottom right, #9ca3af, #4b5563)',
      description: 'のろのろと進む怠け者'
    },
    distraction: { 
      name: '注意散漫', 
      health: 20, 
      speed: 3, 
      emoji: '🤯',
      color: 'linear-gradient(to bottom right, #fb923c, #ef4444)',
      description: '素早く動き回る厄介者'
    },
    procrastination: { 
      name: '先延ばし', 
      health: 60, 
      speed: 0.8, 
      emoji: '⏰',
      color: 'linear-gradient(to bottom right, #a855f7, #dc2626)',
      description: 'タフで時間を奪う大敵'
    },
    burnout: {
      name: '燃え尽き症候群',
      health: 40,
      speed: 1,
      emoji: '🔥',
      color: 'linear-gradient(to bottom right, #dc2626, #eab308)',
      description: '徐々に力を奪う危険な敵'
    },
    perfectionism: {
      name: '完璧主義',
      health: 35,
      speed: 0.5,
      emoji: '💎',
      color: 'linear-gradient(to bottom right, #60a5fa, #9333ea)',
      description: '動きは遅いが非常にしつこい'
    }
  };

  // タスク追加
  const addTask = () => {
    if (newTask.title.trim()) {
      const task = {
        id: Date.now(),
        title: newTask.title,
        difficulty: newTask.difficulty,
        completed: false,
        createdAt: new Date()
      };
      setTasks(prev => [...prev, task]);
      setNewTask({ title: '', difficulty: 'small' });
    }
  };

  // タスク完了
  const completeTask = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    if (task) {
      // 攻撃ユニット生成
      const attackerType = taskTypes[task.difficulty].attackerType;
      const newAttacker = {
        id: Date.now(),
        type: attackerType,
        x: 50,
        y: 150 + Math.random() * 100,
        ...attackerTypes[attackerType],
        currentHealth: attackerTypes[attackerType].health
      };
      setAttackers(prev => [...prev, newAttacker]);
      
      // タスクを完了に設定
      setTasks(prev => prev.map(t => 
        t.id === taskId ? { ...t, completed: true } : t
      ));
      
      // スコア加算
      const scoreBonus = { small: 10, medium: 25, large: 50 };
      setGameState(prev => ({
        ...prev,
        score: prev.score + scoreBonus[task.difficulty]
      }));
    }
  };

  // タスク削除
  const removeTask = (taskId) => {
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  // 敵（守備側）生成
  const spawnDefender = useCallback(() => {
    const enemyTypeKeys = Object.keys(enemyTypes);
    const randomType = enemyTypeKeys[Math.floor(Math.random() * enemyTypeKeys.length)];
    const enemy = {
      id: Date.now() + Math.random(),
      type: randomType,
      x: 450,
      y: 150 + Math.random() * 100,
      ...enemyTypes[randomType],
      currentHealth: enemyTypes[randomType].health,
      isDefender: true
    };
    setEnemies(prev => [...prev, enemy]);
  }, []);

  // ゲームループ
  useEffect(() => {
    if (!gameState.isPlaying) return;

    const gameLoop = setInterval(() => {
      // 攻撃ユニットの移動と敵城攻撃
      setAttackers(prevAttackers => {
        const survivingAttackers = [];
        
        prevAttackers.forEach(attacker => {
          const newX = attacker.x + attacker.speed;
          
          if (newX >= 450) {
            setGameState(prevState => ({
              ...prevState,
              enemyCastle: Math.max(0, prevState.enemyCastle - attacker.attack * 0.3)
            }));
          } else {
            survivingAttackers.push({ ...attacker, x: newX });
          }
        });
        
        return survivingAttackers;
      });

      // 攻撃ユニット vs 守備ユニットの戦闘
      setAttackers(prevAttackers => {
        const updatedAttackers = [...prevAttackers];
        
        setEnemies(prevEnemies => {
          const updatedEnemies = [...prevEnemies];
          
          for (let aIndex = 0; aIndex < updatedAttackers.length; aIndex++) {
            const attacker = updatedAttackers[aIndex];
            if (!attacker) continue;
            
            for (let eIndex = 0; eIndex < updatedEnemies.length; eIndex++) {
              const enemy = updatedEnemies[eIndex];
              if (!enemy) continue;
              
              const distance = Math.sqrt(
                Math.pow(attacker.x - enemy.x, 2) + 
                Math.pow(attacker.y - enemy.y, 2)
              );
              
              if (distance <= 40) {
                updatedEnemies[eIndex] = {
                  ...enemy,
                  currentHealth: Math.max(0, enemy.currentHealth - attacker.attack * 0.2)
                };
                
                updatedAttackers[aIndex] = {
                  ...attacker,
                  currentHealth: Math.max(0, attacker.currentHealth - 10)
                };
                
                break;
              }
            }
          }
          
          return updatedEnemies.filter(enemy => enemy.currentHealth > 0);
        });
        
        return updatedAttackers.filter(attacker => attacker && attacker.currentHealth > 0);
      });
    }, 150);

    const defenderSpawner = setInterval(() => {
      spawnDefender();
    }, 5000);

    return () => {
      clearInterval(gameLoop);
      clearInterval(defenderSpawner);
    };
  }, [gameState.isPlaying, spawnDefender]);

  // ゲームオーバーチェック
  useEffect(() => {
    if (gameState.playerHealth <= 0 && gameState.isPlaying) {
      setGameState(prev => ({ ...prev, isPlaying: false }));
      alert('敗北！スコア: ' + gameState.score);
    }
    if (gameState.enemyCastle <= 0 && gameState.isPlaying) {
      setGameState(prev => ({ ...prev, isPlaying: false }));
      alert('勝利！敵の城を陥落させました！スコア: ' + gameState.score);
    }
  }, [gameState.playerHealth, gameState.enemyCastle, gameState.isPlaying, gameState.score]);

  const startGame = () => {
    setGameState(prev => ({ ...prev, isPlaying: true }));
  };

  const resetGame = () => {
    setEnemies([]);
    setAttackers([]);
    setGameState({ playerHealth: 100, enemyCastle: 100, wave: 1, score: 0, isPlaying: false });
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(to bottom, #1e3a8a, #166534)',
      padding: '16px'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{
          fontSize: '2.5rem',
          fontWeight: 'bold',
          color: 'white',
          textAlign: 'center',
          marginBottom: '24px'
        }}>
          🏰 Task Defense
        </h1>
        
        <div style={{
          backgroundColor: 'white',
          borderRadius: '8px',
          padding: '16px',
          marginBottom: '24px'
        }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', gap: '24px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>🏰 我が城</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#2563eb' }}>{gameState.playerHealth}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>🏴 敵の城</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#dc2626' }}>{gameState.enemyCastle}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>⚔️ 攻撃軍</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#16a34a' }}>{attackers.length}</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '1.125rem', fontWeight: '600' }}>⭐ Score</div>
                <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ca8a04' }}>{gameState.score}</div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              {!gameState.isPlaying && (
                <button 
                  onClick={startGame}
                  style={{
                    padding: '8px 24px',
                    borderRadius: '8px',
                    border: 'none',
                    fontWeight: '600',
                    cursor: 'pointer',
                    backgroundColor: '#22c55e',
                    color: 'white'
                  }}
                >
                  ゲーム開始
                </button>
              )}
              <button 
                onClick={resetGame}
                style={{
                  padding: '8px 24px',
                  borderRadius: '8px',
                  border: 'none',
                  fontWeight: '600',
                  cursor: 'pointer',
                  backgroundColor: '#6b7280',
                  color: 'white'
                }}
              >
                リセット
              </button>
            </div>
          </div>
        </div>

        <div style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '24px'
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '8px',
            padding: '24px'
          }}>
            <h2 style={{
              fontSize: '2rem',
              fontWeight: 'bold',
              marginBottom: '16px'
            }}>📋 タスク管理</h2>
            
            <div style={{
              marginBottom: '16px',
              padding: '16px',
              backgroundColor: '#f9fafb',
              borderRadius: '8px'
            }}>
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px'
              }}>
                <input
                  type="text"
                  placeholder="新しいタスクを入力..."
                  value={newTask.title}
                  onChange={(e) => setNewTask(prev => ({...prev, title: e.target.value}))}
                  style={{
                    border: '1px solid #d1d5db',
                    borderRadius: '4px',
                    padding: '8px 12px'
                  }}
                />
                <div style={{ display: 'flex', gap: '8px' }}>
                  <select
                    value={newTask.difficulty}
                    onChange={(e) => setNewTask(prev => ({...prev, difficulty: e.target.value}))}
                    style={{
                      border: '1px solid #d1d5db',
                      borderRadius: '4px',
                      padding: '8px 12px',
                      flex: '1'
                    }}
                  >
                    <option value="small">小タスク (弓兵派遣)</option>
                    <option value="medium">中タスク (戦士派遣)</option>
                    <option value="large">大タスク (魔法使い派遣)</option>
                  </select>
                  <button
                    onClick={addTask}
                    style={{
                      backgroundColor: '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '4px',
                      padding: '8px 16px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    <Plus size={20} />
                  </button>
                </div>
              </div>
            </div>

            <div style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
              maxHeight: '256px',
              overflowY: 'auto'
            }}>
              {tasks.map(task => (
                <div 
                  key={task.id}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    border: '2px solid',
                    backgroundColor: task.completed ? '#dcfce7' : 'white',
                    borderColor: task.completed ? '#bbf7d0' : '#d1d5db'
                  }}
                >
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px'
                    }}>
                      <span style={{
                        padding: '2px 8px',
                        borderRadius: '4px',
                        fontSize: '12px',
                        color: 'white',
                        fontWeight: '500',
                        backgroundColor: taskTypes[task.difficulty].color
                      }}>
                        {taskTypes[task.difficulty].name}
                      </span>
                      <span style={task.completed ? {textDecoration: 'line-through', color: '#6b7280'} : {}}>
                        {task.title}
                      </span>
                    </div>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      {!task.completed && (
                        <button
                          onClick={() => completeTask(task.id)}
                          style={{
                            border: 'none',
                            background: 'none',
                            cursor: 'pointer',
                            padding: '4px',
                            color: '#16a34a'
                          }}
                        >
                          <Check size={18} />
                        </button>
                      )}
                      <button
                        onClick={() => removeTask(task.id)}
                        style={{
                          border: 'none',
                          background: 'none',
                          cursor: 'pointer',
                          padding: '4px',
                          color: '#dc2626'
                        }}
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
              {tasks.length === 0 && (
                <div style={{
                  textAlign: 'center',
                  color: '#6b7280',
                  padding: '64px 0'
                }}>
                  タスクを追加して攻撃ユニットを派遣しよう！
                </div>
              )}
            </div>
          </div>

          <div style={{
            background: 'linear-gradient(to right, #4ade80, #3b82f6)',
            borderRadius: '8px',
            padding: '16px',
            position: 'relative',
            overflow: 'hidden'
          }}>
            <h2 style={{
              fontSize: '2rem',
              fontWeight: 'bold',
              color: 'white',
              marginBottom: '16px'
            }}>⚔️ 戦場</h2>
            
            <div style={{
              position: 'relative',
              width: '100%',
              height: '320px',
              background: 'linear-gradient(to right, #93c5fd, #fca5a5)',
              borderRadius: '8px',
              border: '4px solid #eab308'
            }}>
              <div style={{
                position: 'absolute',
                left: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '4rem' }}>🏰</div>
                <div style={{
                  fontSize: '12px',
                  color: 'white',
                  padding: '0 4px',
                  borderRadius: '2px',
                  backgroundColor: '#2563eb'
                }}>我が城</div>
              </div>

              <div style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '4rem' }}>🏴</div>
                <div style={{
                  fontSize: '12px',
                  color: 'white',
                  padding: '0 4px',
                  borderRadius: '2px',
                  backgroundColor: '#dc2626'
                }}>敵の城</div>
                <div style={{
                  width: '48px',
                  backgroundColor: '#374151',
                  borderRadius: '9999px',
                  marginTop: '4px',
                  border: '1px solid white'
                }}>
                  <div style={{
                    height: '8px',
                    backgroundColor: '#ef4444',
                    borderRadius: '9999px',
                    width: gameState.enemyCastle + '%',
                    transition: 'width 0.3s'
                  }} />
                </div>
              </div>

              {attackers.map(attacker => {
                const IconComponent = attacker.icon;
                const healthPercent = (attacker.currentHealth / attacker.health) * 100;
                
                return (
                  <div
                    key={attacker.id}
                    style={{
                      position: 'absolute',
                      left: attacker.x + 'px',
                      top: attacker.y + 'px',
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center'
                    }}
                  >
                    <div style={{ position: 'relative' }}>
                      <IconComponent 
                        size={28} 
                        style={{
                          color: attacker.color,
                          backgroundColor: 'white',
                          borderRadius: '50%',
                          padding: '2px',
                          border: '2px solid #3b82f6'
                        }}
                      />
                      <div style={{
                        position: 'absolute',
                        top: '-4px',
                        right: '-4px',
                        width: '12px',
                        height: '12px',
                        backgroundColor: '#3b82f6',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '10px',
                        color: 'white'
                      }}>
                        →
                      </div>
                    </div>
                    
                    <div style={{
                      width: '32px',
                      backgroundColor: '#374151',
                      borderRadius: '9999px',
                      marginTop: '4px',
                      border: '1px solid white'
                    }}>
                      <div style={{
                        height: '4px',
                        borderRadius: '9999px',
                        width: healthPercent + '%',
                        backgroundColor: healthPercent > 60 ? '#22c55e' : healthPercent > 30 ? '#eab308' : '#ef4444'
                      }} />
                    </div>
                  </div>
                );
              })}

              {enemies.map(enemy => {
                const healthPercent = (enemy.currentHealth / enemy.health) * 100;
                
                return (
                  <div
                    key={enemy.id}
                    style={{
                      position: 'absolute',
                      left: enemy.x + 'px',
                      top: enemy.y + 'px',
                      transform: 'translate(-50%, -50%)',
                      textAlign: 'center'
                    }}
                  >
                    <div style={{
                      position: 'relative',
                      width: '40px',
                      height: '40px',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      border: '2px solid #ef4444',
                      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
                      background: enemy.color
                    }}>
                      <span style={{
                        fontSize: '18px',
                        filter: 'drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1))'
                      }}>
                        🛡️{enemy.emoji}
                      </span>
                    </div>

                    <div style={{
                      width: '40px',
                      backgroundColor: '#374151',
                      borderRadius: '9999px',
                      marginTop: '4px',
                      border: '1px solid white'
                    }}>
                      <div style={{
                        height: '4px',
                        borderRadius: '9999px',
                        width: healthPercent + '%',
                        backgroundColor: healthPercent > 60 ? '#22c55e' : healthPercent > 30 ? '#eab308' : '#ef4444'
                      }} />
                    </div>
                  </div>
                );
              })}

              {!gameState.isPlaying && (
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  right: '0',
                  bottom: '0',
                  backgroundColor: 'rgba(0, 0, 0, 0.5)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  textAlign: 'center'
                }}>
                  <div>
                    <div style={{ fontSize: '2rem', marginBottom: '16px' }}>⚔️</div>
                    <div style={{ fontSize: '1.125rem', marginBottom: '8px' }}>敵の城を攻めよう！</div>
                    <div style={{ fontSize: '0.875rem' }}>タスクを完了すると攻撃ユニットが敵城に向かいます</div>
                  </div>
                </div>
              )}
            </div>

            <div style={{
              marginTop: '16px',
              backgroundColor: 'rgba(255, 255, 255, 0.9)',
              borderRadius: '8px',
              padding: '12px'
            }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '16px'
              }}>
                <div>
                  <h3 style={{ fontWeight: 'bold', marginBottom: '8px' }}>我が軍 ({attackers.length})</h3>
                  <div style={{ display: 'flex', gap: '16px', fontSize: '14px' }}>
                    {Object.entries(attackerTypes).map(([key, type]) => {
                      const count = attackers.filter(a => a.type === key).length;
                      const IconComponent = type.icon;
                      return (
                        <div key={key} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <IconComponent size={16} style={{ color: type.color }} />
                          <span>{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                
                <div>
                  <h3 style={{ fontWeight: 'bold', marginBottom: '8px' }}>敵軍守備隊 ({enemies.length})</h3>
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '8px',
                    fontSize: '12px'
                  }}>
                    {Object.entries(enemyTypes).map(([key, type]) => {
                      const count = enemies.filter(e => e.type === key).length;
                      return count > 0 ? (
                        <div key={key} style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                          backgroundColor: '#fef2f2',
                          borderRadius: '4px',
                          padding: '4px 8px'
                        }}>
                          <span>🛡️{type.emoji}</span>
                          <span style={{ fontWeight: '600' }}>{count}</span>
                        </div>
                      ) : null;
                    })}
                  </div>
                </div>
              </div>
              
              <div style={{
                marginTop: '12px',
                padding: '8px',
                backgroundColor: '#eff6ff',
                borderRadius: '4px',
                fontSize: '14px'
              }}>
                {!gameState.isPlaying ? (
                  <span style={{ color: '#6b7280' }}>🎯 タスクを完了して戦いを始めましょう。完了したタスクの規模に応じて強力なユニットを派遣できます。</span>
                ) : gameState.enemyCastle > 80 ? (
                  <span style={{ color: '#dc2626' }}>🏴 敵の城は堅固に守られています！より多くのタスクを完了して攻撃を強化しましょう。</span>
                ) : gameState.enemyCastle > 50 ? (
                  <span style={{ color: '#ca8a04' }}>⚔️ 攻撃が効いています！敵の城の守りが揺らいでいます。</span>
                ) : gameState.enemyCastle > 20 ? (
                  <span style={{ color: '#ea580c' }}>🔥 敵の城が大きなダメージを受けています！勝利まであと少し！</span>
                ) : gameState.enemyCastle > 0 ? (
                  <span style={{ color: '#dc2626' }}>💥 敵の城が崩壊寸前です！最後の一押しです！</span>
                ) : (
                  <span style={{ color: '#16a34a' }}>🎉 勝利！敵の城を陥落させました！</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TaskDefenseGame;