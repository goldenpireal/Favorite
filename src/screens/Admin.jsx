import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import ConfirmModal from '../components/ConfirmModal'

export default function Admin() {
  const [reports, setReports] = useState([])
  const [flagged, setFlagged] = useState([])
  const [err, setErr] = useState('')
  const [feedbacks, setFeedbacks] = useState([])
  
  const [confirm, setConfirm] = useState({ isOpen: false, reportId: null, status: '', severity: '' })
  const [confirmRep, setConfirmRep] = useState({ isOpen: false, reporterId: null, action: '' })
  
  // State for local UI deletion
  const [confirmUi, setConfirmUi] = useState({ isOpen: false, type: '', id: null, action: '' })

  const load = async () => {
    // Fetch UNREAD Feedback only
    const { data: fbData } = await supabase
      .from('feedback')
      .select('*')
      .eq('is_read', false) // <--- Only fetch unread
      .order('created_at', { ascending: false })
    setFeedbacks(fbData ?? [])
    
    // Fetch UNHIDDEN Reports only
    const { data: rData, error } = await supabase
      .from('reports')
      .select(`
        id, reporter_id, offender_id, status, severity, created_at, reason,
        messages ( body )
      `)
      .eq('is_hidden', false) // <--- Only fetch unhidden
      .order('created_at', { ascending: false })
    
    if (error) setErr(error.message)
    setReports(rData ?? [])

    // Fetch Flagged
    const { data: fData } = await supabase
      .from('profiles')
      .select('id')
      .eq('flagged_reporter', true)
    setFlagged(fData ?? [])
  }

  useEffect(() => { load() }, [])

  const copyId = (id) => {
    navigator.clipboard.writeText(id)
    alert("ID copied to clipboard!")
  }

  const executeVerdict = async () => {
    const { reportId, status, severity } = confirm
    const { error } = await supabase.rpc('admin_verdict', { p_report: reportId, p_status: status, p_severity: severity })
    if (error) alert(error.message)
    load()
  }

  const executeReporterVerdict = async () => {
    const { reporterId, action } = confirmRep
    const { error } = await supabase.rpc('admin_verdict_reporter', { p_reporter_id: reporterId, p_action: action })
    if (error) alert(error.message)
    load()
  }

  // NEW: Soft-Delete Handler (Updates DB, doesn't delete)
  const executeUiAction = async () => {
    const { type, id, action } = confirmUi

    if (type === 'feedback') {
      if (action === 'clear') {
        await supabase.from('feedback').update({ is_read: true }).eq('is_read', false)
      } else if (action === 'delete') {
        await supabase.from('feedback').update({ is_read: true }).eq('id', id)
      }
    } 
    else if (type === 'reports') {
      if (action === 'clear') {
        await supabase.from('reports').update({ is_hidden: true }).eq('is_hidden', false)
      } else if (action === 'delete') {
        await supabase.from('reports').update({ is_hidden: true }).eq('id', id)
      }
    }
    
    setConfirmUi({ isOpen: false, type: '', id: null, action: '' })
    load() // Refresh list from DB
  }

  const IdDisplay = ({ label, id }) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: '6px 0', fontSize: '0.85rem' }}>
      <span className="muted">{label}:</span>
      <code style={{ background: 'rgba(0,0,0,0.3)', padding: '2px 6px', borderRadius: '4px' }}>{id}</code>
      <button className="ghost" style={{ padding: '2px 8px', fontSize: '0.7rem' }} onClick={() => copyId(id)}>
        Copy
      </button>
    </div>
  )

  return (
    <main className="pad">
      <h2>Admin Dashboard</h2>
      {err && <p className="err">{err}</p>}
      
      {flagged.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <h3 style={{ color: 'var(--danger)', marginBottom: '1rem' }}>Flagged Reporters</h3>
          {flagged.map(f => (
            <div key={f.id} className="card" style={{ borderColor: 'var(--danger)' }}>
              <IdDisplay label="Reporter ID" id={f.id} />
              <p className="muted" style={{ fontSize: '0.85rem' }}>This user hit the daily report limit and may be spamming.</p>
              <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                <button className="ghost" onClick={() => setConfirmRep({ isOpen: true, reporterId: f.id, action: 'clear' })}>Clear Flag (Legit)</button>
                <button className="ghost danger" onClick={() => setConfirmRep({ isOpen: true, reporterId: f.id, action: 'ban' })}>Ban User (Spammer)</button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FEEDBACK SECTION */}
      {feedbacks.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <div className="row" style={{ marginBottom: '1rem' }}>
            <h3 style={{ color: 'var(--accent)', margin: 0 }}>User Feedback</h3>
            <button 
              className="btn-clear" 
              onClick={() => setConfirmUi({ isOpen: true, type: 'feedback', action: 'clear' })}
            >
              Clear All
            </button>
          </div>
          
          {feedbacks.map(f => (
            <div key={f.id} className="card" style={{ borderLeft: '4px solid var(--accent)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
                <span className="muted" style={{ fontSize: '0.8rem' }}>
                  {new Date(f.created_at).toLocaleString()}
                </span>
                <IdDisplay label="User ID" id={f.user_id || 'deleted'} />
              </div>
              <p style={{ margin: '0 0 15px 0', fontStyle: 'italic', fontSize: '0.95rem' }}>"{f.content}"</p>
              
              <button 
                className="ghost danger" 
                style={{ fontSize: '0.75rem', padding: '0.3rem 0.8rem' }}
                onClick={() => setConfirmUi({ isOpen: true, type: 'feedback', id: f.id, action: 'delete' })}
              >
                Dismiss
              </button>
            </div>
          ))}
        </div>
      )}

      {/* REPORTS SECTION */}
      <div className="row" style={{ marginBottom: '1rem' }}>
        <h3 style={{ margin: 0 }}>Reported Messages</h3>
        {reports.length > 0 && (
          <button 
            className="btn-clear" 
            onClick={() => setConfirmUi({ isOpen: true, type: 'reports', action: 'clear' })}
          >
            Clear All
          </button>
        )}
      </div>
      
      {reports.length === 0 && <p className="muted">No reports to review.</p>}
      
      {reports.map((r) => (
        <div key={r.id} className="card">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <strong>Report #{r.id.slice(0, 4)}</strong>
            <span className="badge" style={{ 
              background: r.status === 'proven' ? 'var(--danger)' : r.status === 'not_proven' ? '#444' : 'var(--warn)' 
            }}>
              {r.status.toUpperCase()}
            </span>
          </div>
          
          <div style={{ marginTop: '10px', marginBottom: '10px' }}>
            <IdDisplay label="Reporter ID" id={r.reporter_id} />
            <IdDisplay label="Offender ID" id={r.offender_id} />
          </div>

          {r.reason && (
            <div style={{ background: 'rgba(255, 255, 255, 0.05)', padding: '10px', borderRadius: '8px', margin: '10px 0', borderLeft: '3px solid var(--accent)' }}>
              <p className="muted" style={{ margin: 0, fontSize: '0.8rem' }}>Report Reason:</p>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>"{r.reason}"</p>
            </div>
          )}
          
          {r.messages && (
            <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '8px', margin: '10px 0' }}>
              <p style={{ margin: 0, fontSize: '0.9rem' }}>Reported Message: "{r.messages.body}"</p>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              {r.status === 'pending' && (
                <>
                  <button className="ghost" onClick={() => setConfirm({ isOpen: true, reportId: r.id, status: 'not_proven' })}>Not Proven</button>
                  <button className="ghost" style={{ borderColor: 'var(--warn)', color: 'var(--warn)' }} onClick={() => setConfirm({ isOpen: true, reportId: r.id, status: 'proven', severity: 'minor' })}>
                    Proven (Minor)
                  </button>
                  <button className="ghost danger" onClick={() => setConfirm({ isOpen: true, reportId: r.id, status: 'proven', severity: 'grave' })}>
                    Proven (Grave → Ban)
                  </button>
                </>
              )}
            </div>
            
            <button 
              className="ghost danger" 
              style={{ fontSize: '0.75rem', padding: '0.3rem 0.8rem' }}
              onClick={() => setConfirmUi({ isOpen: true, type: 'reports', id: r.id, action: 'delete' })}
            >
              Dismiss
            </button>
          </div>
        </div>
      ))}

      <ConfirmModal 
        isOpen={confirm.isOpen}
        title="Confirm Verdict"
        message={`Are you sure you want to mark this as ${confirm.status}? ${confirm.severity === 'grave' ? 'This will permanently ban the user.' : ''}`}
        danger={confirm.status === 'proven'}
        onConfirm={executeVerdict}
        onCancel={() => setConfirm({ isOpen: false })}
      />

      <ConfirmModal 
        isOpen={confirmRep.isOpen}
        title={confirmRep.action === 'ban' ? 'Ban Reporter' : 'Clear Flag'}
        message={confirmRep.action === 'ban' ? 'This will permanently ban the user for spam reporting.' : 'This will clear their flag and allow them to report again.'}
        danger={confirmRep.action === 'ban'}
        onConfirm={executeReporterVerdict}
        onCancel={() => setConfirmRep({ isOpen: false })}
      />

      {/* Modal for Soft Delete */}
      <ConfirmModal 
        isOpen={confirmUi.isOpen}
        title={confirmUi.action === 'clear' ? 'Clear All from View' : 'Dismiss Item'}
        message="This will remove the items from your dashboard. The database records will remain safely stored for your records."
        danger={true}
        onConfirm={executeUiAction}
        onCancel={() => setConfirmUi({ isOpen: false, type: '', id: null, action: '' })}
      />
    </main>
  )
}