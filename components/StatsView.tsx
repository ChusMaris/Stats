
import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Standings from './Standings';
import TeamStats from './TeamStats';
import { fetchTeamStats } from '../services/dataService';
import { Loader2 } from 'lucide-react';
import { Competicion } from '../types';
import { supabase } from '../supabaseClient';
import { softDeleteCompetition } from '../services/dataService';

interface StatsViewProps {
  viewData: {
    matches: any[],
    realMatches: any[],
    equipos: any[],
    competicion: Competicion | null
  };
  selectedCompeticionId: string;
  isAdmin?: boolean;
  temporadaNombre?: string;
  categoriaNombre?: string;
}

const StatsView: React.FC<StatsViewProps> = ({ viewData, selectedCompeticionId, isAdmin, temporadaNombre, categoriaNombre }) => {
  const navigate = useNavigate();
  const initialCompetitionId = String(viewData?.competicion?.id || selectedCompeticionId || '');

  const [selectedTeamId, setSelectedTeamId] = useState<number | string | null>(() => {
    if (!initialCompetitionId) return null;
    return sessionStorage.getItem(`stats:selectedTeam:${initialCompetitionId}`);
  });
  const [teamDetails, setTeamDetails] = useState<{
    matches: any[],
    plantilla: any[],
    allPlantillas?: any[],
    stats: any[],
    movements: any[],
    playerSeconds?: Record<string, number>
  } | null>(() => {
    if (!initialCompetitionId) return null;

    const raw = sessionStorage.getItem(`stats:teamDetails:${initialCompetitionId}`);
    if (!raw) return null;

    try {
      return JSON.parse(raw);
    } catch {
      sessionStorage.removeItem(`stats:teamDetails:${initialCompetitionId}`);
      return null;
    }
  });
  const [loadingTeam, setLoadingTeam] = useState(false);
  const [teamDetailsRefresh, setTeamDetailsRefresh] = useState(0);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [isDeletingCompetition, setIsDeletingCompetition] = useState(false);
  
  const previousCompetitionIdRef = useRef<string>(String(viewData?.competicion?.id || selectedCompeticionId || ''));

  // Clear team details only when the selected competition really changes.
  useEffect(() => {
    const currentCompetitionId = String(viewData?.competicion?.id || selectedCompeticionId || '');
    const previousCompetitionId = previousCompetitionIdRef.current;

    if (!previousCompetitionId) {
      previousCompetitionIdRef.current = currentCompetitionId;
      return;
    }

    if (previousCompetitionId !== currentCompetitionId) {
      setSelectedTeamId(null);
      setTeamDetails(null);
      setLoadingTeam(false);
      sessionStorage.removeItem(`stats:selectedTeam:${previousCompetitionId}`);
      sessionStorage.removeItem(`stats:teamDetails:${previousCompetitionId}`);
    }

    previousCompetitionIdRef.current = currentCompetitionId;
  }, [selectedCompeticionId, viewData?.competicion?.id]);

  useEffect(() => {
    const competitionId = viewData?.competicion?.id || selectedCompeticionId;
    if (!competitionId || !selectedTeamId) return;

    let active = true;
    setLoadingTeam(true);
    fetchTeamStats(competitionId, selectedTeamId)
      .then((details) => {
        if (!active) return;
        setTeamDetails(details);
        sessionStorage.setItem(`stats:teamDetails:${String(competitionId)}`, JSON.stringify(details));
      })
      .catch((error) => {
        if (active) console.error(error);
      })
      .finally(() => {
        if (active) setLoadingTeam(false);
      });

    return () => {
      active = false;
    };
  }, [selectedCompeticionId, viewData?.competicion?.id, selectedTeamId, teamDetailsRefresh]);

  // --- Team Selection Action ---
  const handleTeamSelect = (teamId: number | string) => {
    if (String(teamId) === String(selectedTeamId)) {
      setTeamDetailsRefresh((refresh) => refresh + 1);
      return;
    }

    setSelectedTeamId(teamId);
    const compId = viewData?.competicion?.id || selectedCompeticionId;
    if (compId) {
      sessionStorage.setItem(`stats:selectedTeam:${String(compId)}`, String(teamId));
    }
    setTimeout(() => {
      document.getElementById('team-details')?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  return (
    <div className="animate-fade-in space-y-6 pb-20">
      {viewData?.competicion && isAdmin && (
        <div className="flex justify-end">
          <button onClick={() => setShowDeleteModal(true)} className="px-3 py-1 text-xs bg-red-600 text-white rounded">Eliminar competición</button>
        </div>
      )}
      {/* Compact Clasificación Section */}
      <section className="mb-lg">
          {viewData.equipos.length > 0 ? (
              <Standings 
                  equipos={viewData.equipos} 
                  partidos={viewData.realMatches}
                  esMini={viewData.competicion?.categorias?.es_mini || false}
                  onSelectTeam={handleTeamSelect}
                  selectedTeamId={selectedTeamId}
              />
          ) : (
              <div className="p-8 text-center text-outline bg-surface-container-lowest border border-outline-variant rounded-xl text-sm italic">
                  No hay equipos registrados en esta competición.
              </div>
          )}
          <p className="text-[10px] text-outline mt-2 italic font-medium">
            * Selecciona un equipo para cargar estadísticas avanzadas y listado de partidos.
          </p>
      </section>

      {selectedTeamId && (
          <section id="team-details" className="scroll-mt-24 space-y-md">
               {/* Selected Team Details Header */}
               <div className="flex items-start justify-between mb-sm border-b border-outline-variant/30 pb-3">
                   <div>
                      <h1 className="text-headline-lg-mobile font-bold text-primary tracking-tight leading-tight uppercase">
                         {viewData.equipos.find(e => e.id === selectedTeamId)?.nombre_especifico || 'Equipo Seleccionado'}
                      </h1>
                      <p className="text-body-md font-medium text-outline flex items-center gap-xs mt-0.5">
                         Temporada 2025/26 <span className="w-1 h-1 bg-outline-variant rounded-full"></span> Estadísticas
                      </p>
                   </div>
                   {loadingTeam && (
                     <div className="flex items-center justify-center p-2 bg-primary/5 rounded-full shrink-0 animate-spin">
                       <Loader2 className="text-primary" size={20} />
                     </div>
                   )}
               </div>

               {teamDetails ? (
                   <TeamStats 
                      equipoId={selectedTeamId}
                      matches={teamDetails.matches}
                      plantilla={teamDetails.plantilla}
                      allPlantillas={teamDetails.allPlantillas}
                      stats={teamDetails.stats}
                      movements={teamDetails.movements}
                      playerSeconds={teamDetails.playerSeconds}
                      esMini={viewData.competicion?.categorias?.es_mini || false}
                   />
               ) : (
                  !loadingTeam && (
                    <div className="p-8 text-center text-outline bg-surface-container-lowest border border-dashed border-outline-variant rounded-xl text-sm italic">
                      Cargando detalles del equipo...
                    </div>
                  )
               )}
          </section>
      )}
      {showDeleteModal && viewData?.competicion && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-lg">
            <h3 className="font-bold text-lg mb-2">Confirmar eliminación</h3>
            <p className="text-sm text-slate-600">¿Seguro que quieres mover esta competición a la papelera?</p>
            <p className="mt-2 font-semibold">{`${temporadaNombre || ''} / ${categoriaNombre || viewData.competicion.categorias?.nombre || ''} / ${viewData.competicion.nombre}`}</p>
            {isDeletingCompetition && (
              <div className="mt-3 flex items-center gap-2 text-sm text-slate-700 bg-slate-50 border border-slate-200 rounded p-2">
                <Loader2 size={16} className="animate-spin" />
                <span>Procesando borrado en base de datos. Puede tardar unos segundos...</span>
              </div>
            )}
            <div className="flex justify-end gap-2 mt-4">
              <button
                onClick={() => { setShowDeleteModal(false); }}
                disabled={isDeletingCompetition}
                className="px-3 py-1 rounded border disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancelar
              </button>
              <button
                onClick={async () => {
                  const comp = viewData.competicion;
                  if (!comp) return alert('Competición no encontrada');
                  try {
                    setIsDeletingCompetition(true);
                    const { data: { session } } = await supabase.auth.getSession();
                    if (!session || !session.user) return alert('No autenticado. Inicia sesión para continuar.');
                    const userId = session.user.id;

                    // Comprobación previa en cliente para dar mensaje claro
                    // No comprobación de permisos en la base de datos: la visibilidad del botón
                    // (modo admin local) es la única fuente de verdad para permitir esta acción.

                    const result = await softDeleteCompetition(String(comp.id), userId);
                    console.log('softDeleteCompetition result', result);
                    alert('Competición movida a la papelera');
                    setShowDeleteModal(false);
                    window.location.reload();
                  } catch (e: any) {
                    console.error(e);
                    alert('Error eliminando competición: ' + (e.message || e));
                  } finally {
                    setIsDeletingCompetition(false);
                  }
                }}
                disabled={isDeletingCompetition}
                className="px-3 py-1 bg-red-600 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-2"
              >
                {isDeletingCompetition && <Loader2 size={14} className="animate-spin" />}
                {isDeletingCompetition ? 'Moviendo...' : 'Mover a papelera'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsView;
