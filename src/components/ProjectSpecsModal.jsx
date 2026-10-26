import React from 'react';
import { X, Award, ShieldCheck, FileText, CheckCircle2, Download, Printer } from 'lucide-react';
import { PROJECT_INFO } from '../data/mockData';

export default function ProjectSpecsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(4px)', zIndex: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="card" style={{ maxWidth: '680px', width: '100%', maxHeight: '90vh', overflowY: 'auto', position: 'relative', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
        
        {/* Close Button */}
        <button
          onClick={onClose}
          style={{ position: 'absolute', top: '20px', right: '20px', padding: '6px', borderRadius: '8px', background: '#F1F5F9', color: '#64748B' }}
        >
          <X style={{ width: '18px', height: '18px' }} />
        </button>

        {/* Modal Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '18px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: '#FFF1E8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Award style={{ width: '24px', height: '24px', color: '#E98256' }} />
          </div>
          <div>
            <h2 style={{ fontSize: '20px' }}>rePlate Academic Specification & MoU</h2>
            <p style={{ fontSize: '12px', color: '#64748B' }}>Rekayasa Perangkat Lunak-01 • Universitas Indonesia 2026</p>
          </div>
        </div>

        {/* Project Group & Team */}
        <div style={{ padding: '16px', background: '#F8FAFC', borderRadius: '12px', border: '1px solid #E2E8F0', marginBottom: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <strong style={{ fontSize: '14px', color: '#0F172A' }}>Engineering Team ({PROJECT_INFO.group})</strong>
            <span className="badge badge-primary">FTUI 2026</span>
          </div>
          <p style={{ fontSize: '12px', color: '#64748B', marginBottom: '12px' }}>
            Lecturer: <strong>{PROJECT_INFO.lecturer}</strong>
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {PROJECT_INFO.members.map((m, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '6px 10px', background: '#FFFFFF', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                <span style={{ fontWeight: 700, color: '#0F172A' }}>{m.name} ({m.npm})</span>
                <span style={{ color: '#64748B', fontWeight: 600 }}>{m.role}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Official MoU Box */}
        <div style={{ padding: '16px', background: '#FFF8F0', borderRadius: '12px', border: '1px solid #F8D9C4', marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
            <FileText style={{ width: '16px', height: '16px', color: '#C25424' }} />
            <strong style={{ fontSize: '14px', color: '#9A3412' }}>Memorandum of Understanding (MoU)</strong>
          </div>
          <p style={{ fontSize: '12px', color: '#7C2D12', marginBottom: '8px' }}>
            MoU Number: <strong>{PROJECT_INFO.mou_number}</strong>
          </p>
          <p style={{ fontSize: '11px', color: '#9A3412', lineHeight: 1.5 }}>
            Between <strong>rePlate Project Team</strong> and <strong>{PROJECT_INFO.partner_hotel}</strong> regarding edible food surplus redistribution and automated ESG emissions abating protocols.
          </p>
        </div>

        {/* Action Button */}
        <button
          onClick={onClose}
          className="btn btn-primary"
          style={{ width: '100%', padding: '10px' }}
        >
          Close Specifications
        </button>

      </div>
    </div>
  );
}
