import React from 'react';
import { X, Award, FileText } from 'lucide-react';
import { PROJECT_INFO } from '../data/mockData';

export default function ProjectSpecsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div 
      style={{ 
        position: 'fixed', 
        inset: 0, 
        backgroundColor: 'rgba(28, 30, 33, 0.45)', 
        backdropFilter: 'blur(2px)', 
        zIndex: 100, 
        display: 'flex', 
        alignItems: 'center', 
        justifyContent: 'center', 
        padding: '16px' 
      }}
      onClick={onClose}
    >
      <div 
        style={{ 
          maxWidth: '580px', 
          width: '100%', 
          maxHeight: '88vh', 
          overflowY: 'auto', 
          position: 'relative', 
          backgroundColor: '#FFFFFF',
          borderRadius: '10px',
          border: '1px solid var(--border-subtle)',
          boxShadow: 'var(--shadow-overlay)',
          padding: '24px'
        }}
        onClick={e => e.stopPropagation()}
      >
        
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Close modal"
          style={{ 
            position: 'absolute', 
            top: '18px', 
            right: '18px', 
            padding: '4px', 
            borderRadius: '4px', 
            color: 'var(--text-muted)'
          }}
        >
          <X style={{ width: '16px', height: '16px' }} />
        </button>

        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '12px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '6px', backgroundColor: 'var(--brand-primary-soft)', border: '1px solid var(--brand-primary-line)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Award style={{ width: '18px', height: '18px', color: 'var(--brand-primary)' }} />
          </div>
          <div>
            <h2 style={{ fontSize: '17px', color: 'var(--text-primary)' }}>Project Specifications & MoU</h2>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Rekayasa Perangkat Lunak-01 &bull; Universitas Indonesia 2026</p>
          </div>
        </div>

        {/* Team Details */}
        <div style={{ padding: '12px 14px', backgroundColor: 'var(--surface-subtle)', borderRadius: '6px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <strong style={{ fontSize: '13px', color: 'var(--text-primary)' }}>Engineering Team ({PROJECT_INFO.group})</strong>
            <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--brand-primary)' }}>FTUI 2026</span>
          </div>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px' }}>
            Lecturer: <strong>{PROJECT_INFO.lecturer}</strong>
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
            {PROJECT_INFO.members.map((m, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '5px 8px', backgroundColor: '#FFFFFF', borderRadius: '4px', border: '1px solid var(--border-subtle)' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{m.name} ({m.npm})</span>
                <span style={{ color: 'var(--text-secondary)', fontSize: '11.5px' }}>{m.role}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Official MoU Box */}
        <div style={{ padding: '12px 14px', backgroundColor: 'var(--brand-primary-soft)', borderRadius: '6px', border: '1px solid var(--brand-primary-line)', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
            <FileText style={{ width: '14px', height: '14px', color: 'var(--brand-primary)' }} />
            <strong style={{ fontSize: '13px', color: 'var(--brand-primary-hover)' }}>Memorandum of Understanding (MoU)</strong>
          </div>
          <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', marginBottom: '4px' }}>
            Document ID: <strong>{PROJECT_INFO.mou_number}</strong>
          </p>
          <p style={{ fontSize: '11.5px', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
            Operational partnership between the <strong>rePlate Team</strong> and <strong>{PROJECT_INFO.partner_hotel}</strong> for automated edible food surplus recovery and real-time carbon reduction quantification.
          </p>
        </div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="btn btn-primary"
          style={{ width: '100%', padding: '9px' }}
        >
          Close
        </button>

      </div>
    </div>
  );
}
