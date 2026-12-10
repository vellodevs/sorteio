import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, addDoc, getDocs, onSnapshot, query, orderBy } from 'firebase/firestore';

interface Participante {
  id: string;
  nome: string;
  numeroSorte: number;
}

export function App() {
  const [nome, setNome] = useState('');
  const [participantes, setParticipantes] = useState<Participante[]>([]);
  
  const [isAdmin, setIsAdmin] = useState(false);
  const [mostrarModalSenha, setMostrarModalSenha] = useState(false);
  const [senhaDigitada, setSenhaDigitada] = useState('');
  const [vencedor, setVencedor] = useState<Participante | null>(null);
  const [carregando, setCarregando] = useState(false);

  // SINCRONIZAÇÃO EM TEMPO REAL COM O FIREBASE
  useEffect(() => {
    const q = query(collection(db, "participantes"), orderBy("numeroSorte", "asc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const lista: Participante[] = [];
      snapshot.forEach((doc) => {
        lista.push({ id: doc.id, ...doc.data() } as Participante);
      });
      setParticipantes(lista);
    });
    return () => unsubscribe();
  }, []);

  // CADASTRAR PARTICIPANTE NA NUVEM
  const handleCadastrar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return alert('Digite seu nome!');

    setCarregando(true);
    try {
      // Evitar números duplicados na nuvem
      let numeroAleatorio = Math.floor(Math.random() * 60) + 1;
      while (participantes.some(p => p.numeroSorte === numeroAleatorio)) {
        numeroAleatorio = Math.floor(Math.random() * 60) + 1;
      }

      await addDoc(collection(db, "participantes"), {
        nome: nome.trim(),
        numeroSorte: numeroAleatorio
      });

      setNome('');
      alert('🎉 Cadastro realizado com sucesso! Boa sorte!');
    } catch (error) {
      console.error("Erro ao cadastrar: ", error);
      alert('Erro ao salvar participante. Tente novamente.');
    } finally {
      setCarregando(false);
    }
  };

  // REALIZAR SORTEIO ENTRE OS INSCRITOS NA NUVEM
  const realizarSorteio = () => {
    if (participantes.length === 0) {
      return alert('Não há participantes cadastrados para o sorteio!');
    }

    const indiceSorteado = Math.floor(Math.random() * participantes.length);
    const pessoaSorteada = participantes[indiceSorteado];
    
    setVencedor(pessoaSorteada);
  };

  const handleLoginAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (senhaDigitada === "1234") { 
      setIsAdmin(true);
      setMostrarModalSenha(false);
      setSenhaDigitada('');
    } else {
      alert("Senha incorreta!");
      setSenhaDigitada('');
    }
  };

  return (
    <div style={{ fontFamily: 'Arial, sans-serif', maxWidth: '650px', margin: '30px auto', padding: '20px', background: '#f8fafc', borderRadius: '16px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', borderTop: '6px solid #16a34a' }}>
      
      {/* CABEÇALHO */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '25px', borderBottom: '2px solid #e2e8f0', paddingBottom: '20px' }}>
        <img 
          src="/logo-prefeitura.png" 
          alt="Brasão Prefeitura" 
          style={{ width: '75px', height: 'auto', objectFit: 'contain' }} 
        />
        <div>
          <div style={{ fontSize: '10px', textTransform: 'uppercase', letterSpacing: '1px', fontWeight: 'bold', color: '#1d4ed8', marginBottom: '2px' }}>
            Estado do Rio Grande do Sul
          </div>
          <h1 style={{ fontSize: '16px', color: '#1e3a8a', margin: '0 0 2px 0', textTransform: 'uppercase', fontWeight: '800' }}>
            Prefeitura Municipal de São João do Polêsine
          </h1>
          <div style={{ fontSize: '11px', color: '#dc2626', fontStyle: 'italic', fontWeight: 'bold' }}>
            Gigante na História • Forte na União
          </div>
        </div>
      </div>

      {/* BARRA DE NAVEGAÇÃO */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px', background: '#e2e8f0', padding: '10px 15px', borderRadius: '8px' }}>
        <span style={{ fontSize: '13px', fontWeight: 'bold', color: '#334155' }}>🎟️ Sorteio Ao Vivo via QR Code</span>
        <button 
          onClick={() => {
            if (!isAdmin) {
              setMostrarModalSenha(true);
            } else {
              setIsAdmin(false);
              setVencedor(null);
            }
          }}
          style={{ padding: '8px 14px', background: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' }}
        >
          {isAdmin ? "👤 Voltar para Inscrição" : "🔑 Painel do Organizador"}
        </button>
      </div>

      {/* MODAL DE SENHA ADMIN */}
      {mostrarModalSenha && (
        <div style={{ background: '#e0f2fe', border: '1px solid #7dd3fc', padding: '20px', borderRadius: '10px', marginBottom: '20px', textAlign: 'center' }}>
          <h4 style={{ margin: '0 0 10px 0', color: '#0369a1', fontSize: '15px' }}>🔒 Restrito ao Organizador</h4>
          <form onSubmit={handleLoginAdmin} style={{ display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <input 
              type="password" 
              required 
              placeholder="Digite a senha..." 
              value={senhaDigitada}
              onChange={e => setSenhaDigitada(e.target.value)}
              style={{ padding: '8px 12px', border: '1px solid #bae6fd', borderRadius: '6px', fontSize: '14px', outline: 'none' }}
              autoFocus
            />
            <button type="submit" style={{ padding: '8px 16px', background: '#0284c7', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
              Entrar
            </button>
            <button type="button" onClick={() => setMostrarModalSenha(false)} style={{ padding: '8px 12px', background: '#94a3b8', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
              Cancelar
            </button>
          </form>
        </div>
      )}

      {/* TELA DO PARTICIPANTE */}
      {!isAdmin ? (
        <div>
          <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', marginBottom: '20px', borderLeft: '4px solid #1d4ed8' }}>
            <h3 style={{ marginTop: 0, color: '#1e3a8a', fontSize: '16px' }}>Inscrição para o Sorteio</h3>
            <p style={{ fontSize: '13px', color: '#64748b' }}>Insira seu nome para garantir sua participação ao vivo pelo celular.</p>
            
            <form onSubmit={handleCadastrar}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: '#334155' }}>Seu Nome Completo:</label>
                <input 
                  type="text" 
                  required 
                  disabled={carregando}
                  value={nome} 
                  onChange={e => setNome(e.target.value)} 
                  placeholder="Ex: Maria da Silva" 
                  style={{ width: '100%', padding: '11px', boxSizing: 'border-box', border: '1px solid #cbd5e1', borderRadius: '6px', fontSize: '14px', outline: 'none' }}
                />
              </div>

              <button type="submit" disabled={carregando} style={{ width: '100%', padding: '12px', background: '#16a34a', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer', fontSize: '14px', opacity: carregando ? 0.7 : 1 }}>
                {carregando ? "Cadastrando na Nuvem..." : "Participar do Sorteio 🚀"}
              </button>
            </form>
          </div>

          {/* LISTA EM TEMPO REAL */}
          <div style={{ background: '#fff', padding: '25px', borderRadius: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', borderLeft: '4px solid #ca8a04' }}>
            <h3 style={{ marginTop: 0, color: '#1e3a8a', fontSize: '16px' }}>Cidadãos Inscritos ({participantes.length})</h3>
            
            {participantes.length === 0 ? (
              <p style={{ color: '#94a3b8', fontSize: '13px', fontStyle: 'italic' }}>Aguardando inscrições...</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, maxHeight: '250px', overflowY: 'auto' }}>
                {participantes.map(p => {
                  const foiSorteado = vencedor !== null && vencedor.id === p.id;
                  
                  return (
                    <li key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f1f5f9' }}>
                      <div>
                        <span style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '14px' }}>{p.nome}</span>
                        <div style={{ fontSize: '11px', color: '#64748b', marginTop: '2px' }}>
                          Número da Sorte: <strong style={{ color: '#1d4ed8' }}>{p.numeroSorte < 10 ? `0${p.numeroSorte}` : p.numeroSorte}</strong>
                        </div>
                      </div>

                      {foiSorteado && (
                        <div style={{ background: '#16a34a', color: 'white', padding: '5px 12px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold' }}>
                          🎉 Você foi sorteado!
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      ) : (
        /* TELA DO ADMINISTRADOR */
        <div style={{ background: '#fff', padding: '30px', borderRadius: '12px', textAlign: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.02)', borderLeft: '4px solid #dc2626' }}>
          <span style={{ background: '#fee2e2', color: '#991b1b', padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold' }}>Painel do Organizador — Ao Vivo</span>
          <h3 style={{ color: '#1e3a8a', marginTop: '15px' }}>Central de Sorteio</h3>
          <p style={{ fontSize: '13px', color: '#64748b' }}>Total sincronizado na nuvem: <strong>{participantes.length} pessoas</strong></p>

          <button 
            onClick={realizarSorteio} 
            style={{ padding: '14px 24px', background: '#dc2626', color: 'white', border: 'none', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer', fontSize: '15px', marginTop: '10px', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' }}
          >
            🎲 Sortear Vencedor Agora
          </button>

          {vencedor && (
            <div style={{ marginTop: '30px', background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <h4 style={{ margin: '0 0 10px 0', color: '#475569', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>O Cidadão Vencedor Sorteado Foi:</h4>
              
              <div style={{ fontSize: '20px', fontWeight: 'bold', color: '#16a34a', background: '#dcfce7', padding: '15px', borderRadius: '6px', border: '1px solid #bbf7d0' }}>
                🏆 {vencedor.nome} 
                <div style={{ fontSize: '12px', color: '#15803d', fontWeight: 'normal', marginTop: '4px' }}>
                  Número da Sorte Atribuído: {vencedor.numeroSorte}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* RODAPÉ */}
      <div style={{ textAlign: 'center', marginTop: '30px', fontSize: '11px', color: '#94a3b8' }}>
        Prefeitura Municipal de São João do Polêsine — RS
      </div>

    </div>
  );
}