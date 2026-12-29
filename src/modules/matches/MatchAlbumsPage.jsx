import { useState } from 'react'
import { Row, Col, Button, Badge, Modal, Form } from 'react-bootstrap'
import { Images, Upload, Lock, FolderOpen, ArrowLeft, Layers } from 'lucide-react'
import toast from 'react-hot-toast'
import { useLeague } from '../../core/leagueContext'

export default function MatchAlbumsPage() {
  const { league, features, updateLeagueData, seasonPlayers, seasonAlbums, selectedSeason } = useLeague()
  // null = Folder Overview | 'ALL_RESULTS' = Master All-Results Album | <playerId> = Specific Player Folder
  const [selectedFolder, setSelectedFolder] = useState(null)
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const [uploadTitle, setUploadTitle] = useState('')
  const [uploadPlayerId, setUploadPlayerId] = useState('')

  if (!league) return null
  if (!features.albums) {
    return (
      <div className="slp-card p-4 text-center">
        <Lock size={32} className="slp-muted mb-2" />
        <div className="fw-bold">โมดูลอัลบั้มผลแข่งถูกปิดใช้งาน</div>
      </div>
    )
  }

  const players = seasonPlayers || []
  const albums = seasonAlbums || []

  const handleUploadPhoto = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) return toast.error('รูปต้องขนาดไม่เกิน 2 MB')
    const reader = new FileReader()
    reader.onload = () => {
      const p = players.find((x) => x.id === uploadPlayerId)
      const newPhoto = {
        id: `alb_${Date.now().toString(36)}`,
        date: new Date().toISOString().slice(0, 10),
        season: selectedSeason || league.subtitle || 'Season 1',
        player1Id: p?.id || '',
        player2Id: '',
        title: uploadTitle.trim() || (p ? `ผลแข่ง ${p.name}` : 'รูปผลแข่งใหม่'),
        imageUrl: reader.result
      }
      updateLeagueData((prev) => ({
        ...prev,
        albums: [newPhoto, ...(prev.albums || [])]
      }))
      setUploadTitle('')
      toast.success('อัปโหลดรูปเข้าอัลบั้มลีคนี้เรียบร้อย!')
    }
    reader.readAsDataURL(file)
  }

  const visiblePhotos =
    !selectedFolder || selectedFolder === 'ALL_RESULTS'
      ? albums
      : albums.filter((a) => a.player1Id === selectedFolder || a.player2Id === selectedFolder)

  const selectedPlayer =
    selectedFolder && selectedFolder !== 'ALL_RESULTS'
      ? players.find((p) => p.id === selectedFolder)
      : null

  return (
    <div className="d-flex flex-column gap-3">
      <div className="slp-card p-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-3">
          <div>
            <h5 className="fw-bold mb-0 d-flex align-items-center gap-2">
              <Images size={18} className="slp-primary-text" /> อัลบั้มรูปผลแข่ง ({albums.length} รูป)
            </h5>
            <div className="small slp-muted">มีทั้งอัลบั้มรวมผลแข่งทั้งหมด และแยกโฟลเดอร์ตามนักกีฬา (เฉพาะลีค {league.name})</div>
          </div>
          {selectedFolder && (
            <Button size="sm" className="slp-btn-outline d-inline-flex align-items-center gap-1" onClick={() => setSelectedFolder(null)}>
              <ArrowLeft size={14} /> กลับหน้ารวมโฟลเดอร์
            </Button>
          )}
        </div>

        {/* Quick Upload Photo */}
        <Row className="g-2 align-items-center">
          <Col xs={12} sm={4}>
            <Form.Select size="sm" className="slp-select" value={uploadPlayerId} onChange={(e) => setUploadPlayerId(e.target.value)}>
              <option value="">-- อัลบั้มรวม (หรือผูกนักกีฬา) --</option>
              {players.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Form.Select>
          </Col>
          <Col xs={7} sm={5}>
            <Form.Control
              size="sm"
              className="slp-input"
              placeholder="คำอธิบาย เช่น ต้น 3-1 บอส"
              value={uploadTitle}
              onChange={(e) => setUploadTitle(e.target.value)}
            />
          </Col>
          <Col xs={5} sm={3}>
            <label className="btn btn-sm slp-btn-primary w-100 mb-0 d-inline-flex align-items-center justify-content-center gap-1" style={{ cursor: 'pointer' }}>
              <Upload size={13} /> เพิ่มรูป
              <input type="file" accept="image/*" hidden onChange={handleUploadPhoto} />
            </label>
          </Col>
        </Row>
      </div>

      {/* Master All-Results Album + Player Folders (Chester League Style!) */}
      {!selectedFolder && (
        <Row className="g-2">
          {/* Master Folder: All Match Results */}
          <Col xs={12} sm={6} md={4} lg={3}>
            <div
              className="slp-card p-3 text-center h-100 d-flex flex-column justify-content-center align-items-center"
              style={{ cursor: 'pointer', border: '2px solid var(--slp-primary)' }}
              onClick={() => setSelectedFolder('ALL_RESULTS')}
            >
              <Layers size={28} className="slp-accent-text mb-1" />
              <div className="fw-bold small">📸 รวมผลการแข่งขันทั้งหมด</div>
              <div className="slp-muted" style={{ fontSize: '0.72rem' }}>All Match Photos</div>
              <Badge bg="warning" text="dark" className="mt-1">
                {albums.length} รูป
              </Badge>
            </div>
          </Col>

          {/* Individual Player Folders */}
          {players.map((p) => {
            const count = albums.filter((a) => a.player1Id === p.id || a.player2Id === p.id).length
            return (
              <Col key={p.id} xs={6} sm={4} md={3}>
                <div
                  className="slp-card p-3 text-center h-100"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setSelectedFolder(p.id)}
                >
                  <FolderOpen size={24} className={count > 0 ? 'slp-primary-text mb-1' : 'slp-muted mb-1'} />
                  <div className="fw-bold small text-truncate">{p.name}</div>
                  <Badge bg={count > 0 ? 'info' : 'secondary'} text={count > 0 ? 'dark' : 'light'} className="mt-1">
                    {count} รูป
                  </Badge>
                </div>
              </Col>
            )
          })}
        </Row>
      )}

      {/* Photo Grid */}
      <div className="slp-card p-3">
        <div className="fw-bold small mb-2">
          {selectedFolder === 'ALL_RESULTS'
            ? `📸 อัลบั้มรวมผลการแข่งขันทั้งหมด (${visiblePhotos.length} รูป)`
            : selectedPlayer
            ? `📂 โฟลเดอร์ของ: ${selectedPlayer.name} (${visiblePhotos.length} รูป)`
            : `📸 รูปผลแข่งล่าสุดทั้งหมด (${visiblePhotos.length} รูป)`}
        </div>
        {visiblePhotos.length === 0 ? (
          <div className="small slp-muted text-center py-3">ยังไม่มีรูปผลแข่งในโฟลเดอร์นี้</div>
        ) : (
          <Row className="g-2 g-md-3">
            {visiblePhotos.map((ph) => (
              <Col key={ph.id} xs={6} md={4}>
                <div
                  className="slp-card-alt overflow-hidden h-100"
                  style={{ cursor: 'pointer' }}
                  onClick={() => setPreviewPhoto(ph)}
                >
                  <img src={ph.imageUrl} alt={ph.title} style={{ width: '100%', height: 140, objectFit: 'cover' }} />
                  <div className="p-2">
                    <div className="fw-bold small text-truncate">{ph.title}</div>
                    <div className="slp-muted" style={{ fontSize: '0.72rem' }}>{ph.date}</div>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        )}
      </div>

      {/* Lightbox Modal */}
      <Modal show={Boolean(previewPhoto)} onHide={() => setPreviewPhoto(null)} centered size="lg">
        <Modal.Header closeButton style={{ background: 'var(--slp-surface)', color: 'var(--slp-text)', borderColor: 'var(--slp-border)' }}>
          <Modal.Title className="fs-6 fw-bold">{previewPhoto?.title}</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-2 text-center" style={{ background: '#000' }}>
          {previewPhoto && (
            <img src={previewPhoto.imageUrl} alt={previewPhoto.title} style={{ maxWidth: '100%', maxHeight: '72vh', borderRadius: 8 }} />
          )}
        </Modal.Body>
      </Modal>
    </div>
  )
}
