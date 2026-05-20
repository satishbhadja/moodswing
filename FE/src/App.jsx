import { useState } from 'react';
import toast from 'react-hot-toast';
import './App.css';
import { useAddMood, useMoodList } from './hooks/useMood';

const MOOD_STYLES = {
  Happy: {
    color: '#FFD93D',
    mouth: 'M35 60 Q50 75 65 60',
    eyebrows: [
      { x1: 28, y1: 28, x2: 40, y2: 24 },
      { x1: 60, y1: 24, x2: 72, y2: 28 },
    ],
  },
  Neutral: {
    color: '#BDBDBD',
    mouth: 'M35 65 L65 65',
    eyebrows: [
      { x1: 28, y1: 28, x2: 40, y2: 28 },
      { x1: 60, y1: 28, x2: 72, y2: 28 },
    ],
  },
  Sad: {
    color: '#74C0FC',
    mouth: 'M35 70 Q50 50 65 70',
    eyebrows: [
      { x1: 28, y1: 24, x2: 40, y2: 30 },
      { x1: 60, y1: 30, x2: 72, y2: 24 },
    ],
  },
};

const MOODS = Object.keys(MOOD_STYLES);

function MoodFace({ mood, className = 'face-svg' }) {
  const current = MOOD_STYLES[mood] ?? MOOD_STYLES.Neutral;

  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="40" fill={current.color} />

      <circle cx="35" cy="42" r="5" fill="black" />
      <circle cx="65" cy="42" r="5" fill="black" />

      {current.eyebrows.map((brow, index) => (
        <line
          key={index}
          x1={brow.x1}
          y1={brow.y1}
          x2={brow.x2}
          y2={brow.y2}
          stroke="black"
          strokeWidth="3"
        />
      ))}

      <path
        d={current.mouth}
        stroke="black"
        strokeWidth="4"
        fill="transparent"
      />
    </svg>
  );
}

function App() {
  const [selectedMood, setSelectedMood] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [moodNote, setMoodNote] = useState('');
  const { data: moodList, isLoading } = useMoodList();
  const { mutateAsync: addMoodAsync, isPending } = useAddMood({});

  const formattedEntries = (moodList ?? []).slice(0, 7).map(item => {
    const moodName = item.moodType ?? 'Neutral';
    const style = MOOD_STYLES[moodName] ?? MOOD_STYLES.Neutral;

    return {
      id: item.id,
      name: moodName,
      color: style.color,
      date: item.created_On
        ? new Date(item.created_On).toLocaleDateString()
        : '',
    };
  });

  const openSubmitModal = () => {
    if (!selectedMood) return;
    setMoodNote('');
    setIsModalOpen(true);
  };

  const closeSubmitModal = () => {
    if (isPending) return;
    setIsModalOpen(false);
    setMoodNote('');
  };

  const handleConfirmSubmit = async (event) => {
    event.preventDefault();
    if (!selectedMood || isPending) return;

    try {
      await addMoodAsync({
        data: {
          moodType: selectedMood,
          optionalNote: moodNote.trim(),
          timeStamp: new Date().toISOString(),
        },
      });

      toast.success(`${selectedMood} mood saved successfully!`);
      setSelectedMood('');
      setMoodNote('');
      setIsModalOpen(false);
    } catch (error) {
      console.error('Failed to submit mood:', error);
      toast.error('Failed to save mood. Please try again.');
    }
  };

  return (
    <div className="container">
      <span className="main">Select Mood</span>

      <div className="mood-wrapper">
        {MOODS.map(mood => (
          <div
            key={mood}
            className={`mood-card ${selectedMood === mood ? 'selected' : ''}`}
            onClick={() => setSelectedMood(mood)}
          >
            <MoodFace mood={mood} />
            <p>{mood}</p>
          </div>
        ))}
      </div>

      <button
        className="submit-btn"
        type="button"
        onClick={openSubmitModal}
        disabled={!selectedMood}
      >
        Submit Mood
      </button>

      {isModalOpen && (
        <div className="modal-overlay" onClick={closeSubmitModal}>
          <div
            className="modal-content"
            onClick={event => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="mood-modal-title"
          >
            <button
              type="button"
              className="modal-close-btn"
              onClick={closeSubmitModal}
              aria-label="Close modal"
            >
              ×
            </button>

            <h2 id="mood-modal-title" className="modal-title">
              Add mood note
            </h2>

            <div className="modal-mood-preview">
              <MoodFace mood={selectedMood} />
              <p>{selectedMood}</p>
            </div>

            <form className="modal-form" onSubmit={handleConfirmSubmit}>
              <label htmlFor="mood-note" className="modal-label">
                How are you feeling today?
              </label>
              <input
                id="mood-note"
                type="text"
                className="modal-input"
                placeholder="Write a short note..."
                value={moodNote}
                onChange={event => setMoodNote(event.target.value)}
                autoFocus
              />

              <div className="modal-actions">
                <button
                  type="button"
                  className="modal-btn modal-btn--secondary"
                  onClick={closeSubmitModal}
                  disabled={isPending}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="modal-btn modal-btn--primary"
                  disabled={isPending}
                >
                  {isPending ? 'Submitting...' : 'Submit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <h2 className="timeline-title">Past 7 entries mood</h2>

      <div className="timeline">
        {isLoading ? (
          <p>Loading...</p>
        ) : formattedEntries.length === 0 ? (
          <p>No mood entries yet.</p>
        ) : (
          formattedEntries.map((entry, index) => (
            <div
              key={entry.id}
              className={`timeline-item ${index % 2 === 0 ? 'top' : 'bottom'}`}
            >
              <div
                className="timeline-circle"
                style={{ background: entry.color }}
              >
                <MoodFace mood={entry.name} className="face-svg face-svg--timeline" />
              </div>

              <div className="timeline-card">
                <h3>{entry.name}</h3>
                <p className="date">{entry.date}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;
