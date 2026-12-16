import { Composition } from 'remotion'
import { VictorCassette } from './victor/VictorCassette'

/**
 * One composition per portfolio thumbnail. Each renders a seamless, muted
 * loop at the card's 16:10 ratio; frame 0 doubles as the still poster.
 */
export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id='VictorCassette'
        component={VictorCassette}
        durationInFrames={180}
        fps={30}
        width={1280}
        height={800}
        defaultProps={{
          name: 'Victor Cassette Speaker',
          client: 'NAXA Electronics',
          role: 'Visual Designer',
          tags: ['Product Design', 'Packaging', 'Email', 'Digital Marketing', 'Branding'],
        }}
      />
    </>
  )
}
