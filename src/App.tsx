import { useEffect, useRef, useState } from 'react'
import './App.css'

type SquareValue = '○' | '×' | null
type Player = '○' | '×'
type WinnerResult = {
  winner: SquareValue
  winningLine: number[]
}
type Scores = {
  human: number
  cpu: number
  draws: number
}
type FirstPlayer = 'human' | 'cpu'

const winningLines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
]

const centerSquare = 4
const cornerSquares = [0, 2, 6, 8]
const scoreStorageKey = 'tic-tac-toe-scores'
const initialScores: Scores = {
  human: 0,
  cpu: 0,
  draws: 0,
}

// LocalStorageに保存されたスコアを読み込みます。
function loadScores(): Scores {
  try {
    const savedScores = localStorage.getItem(scoreStorageKey)
    if (!savedScores) {
      return initialScores
    }

    const parsedScores = JSON.parse(savedScores) as Partial<Scores>
    return {
      human: typeof parsedScores.human === 'number' ? parsedScores.human : 0,
      cpu: typeof parsedScores.cpu === 'number' ? parsedScores.cpu : 0,
      draws: typeof parsedScores.draws === 'number' ? parsedScores.draws : 0,
    }
  } catch {
    return initialScores
  }
}

// 勝者と、3つ並んだマスの番号を調べます。
function calculateWinner(board: SquareValue[]): WinnerResult {
  for (const line of winningLines) {
    const [first, second, third] = line

    if (
      board[first] &&
      board[first] === board[second] &&
      board[first] === board[third]
    ) {
      return {
        winner: board[first],
        winningLine: line,
      }
    }
  }

  return {
    winner: null,
    winningLine: [],
  }
}

// 空いているマスの番号をまとめて返します。
function findEmptySquares(board: SquareValue[]) {
  return board
    .map((square, index) => (square === null ? index : null))
    .filter((index): index is number => index !== null)
}

// 指定したプレイヤーが次の一手で勝てるマスを探します。
function findWinningSquare(board: SquareValue[], player: Player) {
  const emptySquares = findEmptySquares(board)

  for (const squareIndex of emptySquares) {
    const testBoard = [...board]
    testBoard[squareIndex] = player

    if (calculateWinner(testBoard).winner === player) {
      return squareIndex
    }
  }

  return null
}

// 候補の中からランダムに1つ選びます。
function chooseRandomSquare(squareIndexes: number[]) {
  const randomIndex = Math.floor(Math.random() * squareIndexes.length)
  return squareIndexes[randomIndex]
}

// 優先順位にしたがってCPUが置くマスを決めます。
function chooseCpuSquare(board: SquareValue[]) {
  const winningSquare = findWinningSquare(board, '×')
  if (winningSquare !== null) {
    return winningSquare
  }

  const blockingSquare = findWinningSquare(board, '○')
  if (blockingSquare !== null) {
    return blockingSquare
  }

  if (board[centerSquare] === null) {
    return centerSquare
  }

  const emptyCorners = cornerSquares.filter((index) => board[index] === null)
  if (emptyCorners.length > 0) {
    return chooseRandomSquare(emptyCorners)
  }

  const emptySquares = findEmptySquares(board)
  return emptySquares.length > 0 ? chooseRandomSquare(emptySquares) : null
}

function App() {
  const [board, setBoard] = useState<SquareValue[]>(Array(9).fill(null))
  const [isCpuTurn, setIsCpuTurn] = useState(false)
  const [scores, setScores] = useState<Scores>(loadScores)
  const [currentFirstPlayer, setCurrentFirstPlayer] =
    useState<FirstPlayer>('human')
  const [selectedFirstPlayer, setSelectedFirstPlayer] =
    useState<FirstPlayer>('human')
  const [isAutoSwitchEnabled, setIsAutoSwitchEnabled] = useState(false)
  const [hasPendingSelection, setHasPendingSelection] = useState(false)
  const [showNextGameMessage, setShowNextGameMessage] = useState(false)
  const hasRecordedResult = useRef(false)

  const { winner, winningLine } = calculateWinner(board)
  const isDraw = !winner && board.every((square) => square !== null)
  const isGameOver = winner !== null || isDraw
  const hasGameStarted = board.some((square) => square !== null) || isCpuTurn

  // スコアが変わるたびにLocalStorageへ保存します。
  useEffect(() => {
    localStorage.setItem(scoreStorageKey, JSON.stringify(scores))
  }, [scores])

  // 1ゲームにつき一度だけ、結果をスコアへ加えます。
  useEffect(() => {
    if (!isGameOver || hasRecordedResult.current) {
      return
    }

    hasRecordedResult.current = true

    setScores((currentScores) => {
      if (winner === '○') {
        return { ...currentScores, human: currentScores.human + 1 }
      }

      if (winner === '×') {
        return { ...currentScores, cpu: currentScores.cpu + 1 }
      }

      return { ...currentScores, draws: currentScores.draws + 1 }
    })
  }, [isGameOver, winner])

  // CPUの番になったら、優先順位にしたがって置くマスを選びます。
  useEffect(() => {
    if (!isCpuTurn || isGameOver) {
      return
    }

    const timerId = window.setTimeout(() => {
      setBoard((currentBoard) => {
        const cpuSquare = chooseCpuSquare(currentBoard)

        if (cpuSquare === null || calculateWinner(currentBoard).winner) {
          return currentBoard
        }

        const nextBoard = [...currentBoard]
        nextBoard[cpuSquare] = '×'

        return nextBoard
      })

      setIsCpuTurn(false)
    }, 500)

    return () => window.clearTimeout(timerId)
  }, [isCpuTurn, isGameOver])

  function handleSquareClick(index: number) {
    if (board[index] !== null || isCpuTurn || isGameOver) {
      return
    }

    const nextBoard = [...board]
    nextBoard[index] = '○'
    setBoard(nextBoard)

    if (
      !calculateWinner(nextBoard).winner &&
      nextBoard.some((square) => square === null)
    ) {
      setIsCpuTurn(true)
    }
  }

  function selectFirstPlayer(firstPlayer: FirstPlayer) {
    setSelectedFirstPlayer(firstPlayer)

    if (hasGameStarted) {
      setHasPendingSelection(true)
      setShowNextGameMessage(true)
      return
    }

    setCurrentFirstPlayer(firstPlayer)
    setIsCpuTurn(firstPlayer === 'cpu')
    setShowNextGameMessage(false)
  }

  function handleAutoSwitchChange() {
    setIsAutoSwitchEnabled((currentValue) => !currentValue)

    if (hasGameStarted) {
      setShowNextGameMessage(true)
    }
  }

  function resetGame() {
    let nextFirstPlayer = selectedFirstPlayer

    if (isAutoSwitchEnabled && !hasPendingSelection) {
      nextFirstPlayer = currentFirstPlayer === 'human' ? 'cpu' : 'human'
    }

    setBoard(Array(9).fill(null))
    setCurrentFirstPlayer(nextFirstPlayer)
    setSelectedFirstPlayer(nextFirstPlayer)
    setIsCpuTurn(nextFirstPlayer === 'cpu')
    setHasPendingSelection(false)
    setShowNextGameMessage(false)
    hasRecordedResult.current = false
  }

  function resetScores() {
    // 終了済みの現在のゲームを、リセット直後に数え直さないようにします。
    if (isGameOver) {
      hasRecordedResult.current = true
    }

    setScores(initialScores)
  }

  function getStatusMessage() {
    if (winner === '○') return 'あなたの勝ちです'
    if (winner === '×') return 'CPUの勝ちです'
    if (isDraw) return '引き分けです'
    if (isCpuTurn) return 'CPUの番です'
    return 'あなたの番です'
  }

  return (
    <main className="game">
      <h1>三目並べ</h1>
      <p className="player-guide">あなたは「○」、CPUは「×」です</p>

      <section className="score-board" aria-label="スコア">
        <div>
          <span>あなた</span>
          <strong>{scores.human}</strong>
        </div>
        <div>
          <span>CPU</span>
          <strong>{scores.cpu}</strong>
        </div>
        <div>
          <span>引き分け</span>
          <strong>{scores.draws}</strong>
        </div>
      </section>

      <section className="turn-settings" aria-label="先攻後攻の設定">
        <p className="settings-title">あなたの手番</p>

        <div className="first-player-buttons">
          <button
            className={`first-player-button ${
              selectedFirstPlayer === 'human' ? 'selected' : ''
            }`}
            type="button"
            onClick={() => selectFirstPlayer('human')}
            aria-pressed={selectedFirstPlayer === 'human'}
          >
            先攻
          </button>
          <button
            className={`first-player-button ${
              selectedFirstPlayer === 'cpu' ? 'selected' : ''
            }`}
            type="button"
            onClick={() => selectFirstPlayer('cpu')}
            aria-pressed={selectedFirstPlayer === 'cpu'}
          >
            後攻
          </button>
        </div>

        <label className="auto-switch">
          <input
            type="checkbox"
            checked={isAutoSwitchEnabled}
            onChange={handleAutoSwitchChange}
          />
          <span>ゲームごとに先攻・後攻を自動で切り替える</span>
        </label>

        {showNextGameMessage && (
          <p className="next-game-message">次のゲームから反映します</p>
        )}
      </section>

      <p className="status" aria-live="polite">
        {getStatusMessage()}
      </p>

      <div className="board" aria-label="三目並べの盤面">
        {board.map((square, index) => {
          const isWinningSquare = winningLine.includes(index)

          return (
            <button
              className={`square ${square === '○' ? 'circle' : 'cross'} ${
                isWinningSquare ? 'winning-square' : ''
              }`}
              type="button"
              key={index}
              onClick={() => handleSquareClick(index)}
              disabled={square !== null || isCpuTurn || isGameOver}
              aria-label={`${index + 1}番目のマス${square ? `: ${square}` : ': 空き'}`}
            >
              {square}
            </button>
          )
        })}
      </div>

      <div className="reset-buttons">
        <button className="reset-button" type="button" onClick={resetGame}>
          ゲームをリセット
        </button>
        <button
          className="score-reset-button"
          type="button"
          onClick={resetScores}
        >
          スコアをリセット
        </button>
      </div>
    </main>
  )
}

export default App
