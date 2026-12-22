import { useState } from 'react'
import { ArrowUpRight, Plus } from 'lucide-react'
import {
  buildCopy,
  chapters,
  investigation,
  questions,
  type ChapterId,
  type DetailTab,
} from '../../content/chapters'
import {
  antiJoinSql,
  cardinalitySql,
  duplicateSql,
  referenceSql,
} from '../../content/examples'
import {
  Architecture,
  AttributeComparison,
  Choice,
  CircularGraph,
  ConfigGenerator,
  SchemaExplorer,
  StaffingSearch,
  Stepper,
  TransformInspector,
  ValidationLab,
  XmlInspector,
} from '../interactions/Demos'
import CodeBlock from '../interactions/CodeBlock'
import LineageInspector from '../interactions/LineageInspector'

const learningSteps = [
  [
    'Understand the requirement',
    'Clarify the expected behavior, constraints, and definition of done.',
  ],
  [
    'Observe the current system',
    'Follow the existing workflow and inspect its inputs and outputs.',
  ],
  [
    'Reproduce a small example',
    'Build the smallest test that demonstrates the behavior.',
  ],
  [
    'Investigate',
    'Read documentation, inspect existing implementations, and consult people familiar with the system.',
  ],
  [
    'Test an explanation',
    'Change one assumption at a time and observe what happens.',
  ],
  [
    'Verify and document',
    'Confirm the result, account for edge cases, and preserve what was learned.',
  ],
]

function LearningApproach() {
  const [open, setOpen] = useState(false)
  return (
    <div className="learning">
      <button onClick={() => setOpen(!open)} aria-expanded={open}>
        When I don't know yet{' '}
        <Plus size={17} className={open ? 'rotated' : ''} />
      </button>
      {open && (
        <>
          <p className="caption">My engineering approach</p>
          <ol>
            {learningSteps.map(([title, body]) => (
              <li key={title}>
                <h4>{title}</h4>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}

function Decisions({ id }: { id: ChapterId }) {
  switch (id) {
    case 'discovery':
      return (
        <>
          <h3>Useful profiles. Less friction.</h3>
          <p>
            Better staffing decisions require useful profile information.
            Collecting more information also increases onboarding friction.
          </p>
          <p>
            I worked on both sides by simplifying sign-in, supporting profile
            enrichment, and improving how associates maintain their experience.
          </p>
          <h3>Reconsider the premise</h3>
          <span className="overline">
            New York Life · discovery, not completed delivery
          </span>
          <p>
            We approached the account with AI agent ideas. After learning more
            about the team's workflows, we changed direction and received an
            existing engineering backlog item to explore.
          </p>
        </>
      )
    case 'ingestion':
      return (
        <>
          <h3>Batch or incremental?</h3>
          <Choice
            options={['Batch', 'Incremental']}
            descriptions={[
              'A simpler operational model, suitable for scheduled reporting, with higher potential latency.',
              'Processes changes as they arrive and can reduce unnecessary processing. Requires reliable change identification and recovery.',
            ]}
          />
          <p>
            The right design depends on freshness, volume, reliability, and
            operational constraints.
          </p>
        </>
      )
    case 'modeling':
      return (
        <>
          <h3>Flexible attributes or typed columns?</h3>
          <AttributeComparison />
        </>
      )
    case 'transformation':
      return (
        <>
          <h3>Python or SQL?</h3>
          <Choice
            options={['Python', 'SQL']}
            descriptions={[
              'Parsing irregular structures, API integration, configuration generation, and custom procedural logic.',
              'Set-based transformations, joins and aggregations, relational validation, and warehouse-native processing.',
            ]}
          />
          <p>
            I choose the execution environment based on the shape of the
            problem, the location of the data, and the cost of maintaining the
            solution.
          </p>
        </>
      )
    case 'validation':
      return (
        <>
          <h3>Reject, quarantine, or warn?</h3>
          <Choice
            options={['Reject', 'Quarantine', 'Warn']}
            descriptions={[
              'Use when invalid data makes the entire delivery unusable.',
              'Separate problematic records while preserving them for investigation and recovery.',
              'Record a noncritical issue while allowing processing to continue.',
            ]}
          />
          <p>
            The decision depends on downstream consequences, data quality
            requirements, and recovery procedures.
          </p>
        </>
      )
    case 'deployment':
      return (
        <>
          <h3>
            A different environment.
            <br />A different set of constraints.
          </h3>
          <dl className="paired-list">
            {[
              ['Local files', 'Persistent object storage'],
              ['Local database', 'Managed PostgreSQL'],
              ['Local configuration', 'Runtime configuration and secrets'],
              [
                'Local authentication assumptions',
                'Enterprise identity integration',
              ],
            ].map(([from, to]) => (
              <div key={from}>
                <dt>{from}</dt>
                <dd>→ {to}</dd>
              </div>
            ))}
          </dl>
          <h3>What I would verify before scaling</h3>
          <p className="caption">
            Engineering considerations, not a list of completed work.
          </p>
          <ul className="question-list">
            {[
              'Repeatable deployments',
              'Rollback procedures',
              'Backup and restoration',
              'Monitoring and alerts',
              'Secret rotation',
              'Scheduled background processing',
              'Access controls',
              'Recovery testing',
            ].map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </>
      )
    case 'consumption':
      return (
        <>
          <h3>Design around the decision.</h3>
          <p>
            The most useful feature is the one that helps the user complete
            their task.
          </p>
          <p>
            The goal of finding suitable people influenced profile fields,
            filtering, and search. The question was not how much information we
            could display, but what someone needed to make a staffing decision.
          </p>
          <h3>Feedbacked</h3>
          <p>
            I co-founded a user-testing platform connecting startups with people
            willing to provide structured product feedback. I worked on
            verification, surveys, workflows, and product iteration.
          </p>
          <p>
            The platform reached more than 900 verified users and more than 30
            verified startups, according to project résumé records. These are
            project-level outcomes.
          </p>
        </>
      )
  }
}

export default function TechnicalContent({
  id,
  tab,
  corrected,
  onCorrect,
}: {
  id: ChapterId
  tab: DetailTab
  corrected: boolean
  onCorrect: (v: boolean) => void
}) {
  const chapter = chapters.find((c) => c.id === id)!
  return (
    <div className="technical-content" key={`${id}/${tab}`}>
      {tab === 'ask' && (
        <>
          <span className="overline">Before implementation</span>
          <h3>Start with the decision.</h3>
          {id === 'discovery' && (
            <p>
              Before implementation, I want to understand the decision the data
              needs to support.
            </p>
          )}
          <ul className="question-list">
            {questions[id].map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </>
      )}
      {tab === 'build' && (
        <>
          <span className="overline">My experience · {chapter.project}</span>
          <h3>{chapter.evidence}</h3>
          {buildCopy[id].map((p) => (
            <p key={p}>{p}</p>
          ))}
          {id === 'discovery' && (
            <>
              <h3>The feedback loop</h3>
              <Stepper
                labels={['Observe', 'Reproduce', 'Understand', 'Automate']}
                steps={investigation.discovery}
              />
              <h3>Soverflow</h3>
              <p>
                I worked with a collaborator to research enterprise workflows,
                develop initial hypotheses, and speak with account leaders about
                problems worth solving.
              </p>
            </>
          )}
          {id === 'ingestion' && (
            <>
              <Architecture ingestion />
              <h3>The arriving record</h3>
              <XmlInspector />
            </>
          )}
          {id === 'modeling' && (
            <>
              <h3>What one row represents</h3>
              <SchemaExplorer />
              <h3>Windmaker</h3>
              <span className="overline">In development</span>
              <p>
                I developed a personal AI coaching application using Foundry,
                Ontology Manager, AIP Chatbot Studio, Workshop, Python, APIs,
                retrieval, and ontology-backed Actions. The project explored how
                structured entities and relationships could support an agent
                that performs actions.
              </p>
            </>
          )}
          {id === 'transformation' && <TransformInspector />}
          {id === 'validation' && (
            <>
              <h3>Inspect the exception</h3>
              <ValidationLab corrected={corrected} onCorrect={onCorrect} />
              <h3>From manual steps to reusable configuration</h3>
              <p>
                Generating device validation configurations involved repeated
                manual work. I reproduced the workflow, wrote the SQL, and built
                a Python interface that generated JSON configurations for the
                validation process.
              </p>
              <p>
                I addressed output and deduplication issues, added
                documentation, and expanded support across multiple device
                types. A teammate subsequently improved the tool.
              </p>
              <ConfigGenerator />
            </>
          )}
          {id === 'deployment' && <Architecture />}
          {id === 'consumption' && (
            <>
              <h3>From information to a decision</h3>
              <StaffingSearch />
              <h3>Keep the source within reach</h3>
              <LineageInspector />
            </>
          )}
        </>
      )}
      {tab === 'decide' && <Decisions id={id} />}
      {tab === 'investigate' && (
        <>
          <span className="overline">
            {id === 'discovery' || id === 'deployment'
              ? 'My experience + engineering approach'
              : id === 'consumption'
                ? 'IBM Social · 2026'
                : 'How I would investigate'}
          </span>
          <h3>
            {id === 'ingestion'
              ? "The delivery hasn't arrived."
              : id === 'modeling'
                ? 'A join multiplies the records.'
                : id === 'transformation'
                  ? 'Where did the devices go?'
                  : id === 'validation'
                    ? 'Debugging is a discipline.'
                    : id === 'deployment'
                      ? 'It worked locally.'
                      : id === 'consumption'
                        ? 'Useful systems evolve.'
                        : 'Understand it before automating it.'}
          </h3>
          {id === 'discovery' && (
            <p>
              At AEP, before automating a device validation workflow, I observed
              how it was performed, reproduced it manually, and wrote the
              underlying SQL. I then built a Python interface that generated
              JSON configurations used to produce validation queries.
            </p>
          )}
          {id === 'deployment' && (
            <>
              <p>
                Some integrations required additional investigation after moving
                the application to the cloud. Credly badge imports were
                subsequently restored. Certain W3 profile synchronization
                capabilities depended on the deployment environment.
              </p>
              <p className="caption">
                The following is how I would investigate a local-versus-cloud
                integration failure.
              </p>
            </>
          )}
          {id === 'consumption' ? (
            <ol className="milestones">
              {investigation[id].map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
          ) : (
            <Stepper
              steps={investigation[id]}
              labels={
                id === 'validation'
                  ? ['Reproduce', 'Isolate', 'Inspect', 'Correct', 'Verify']
                  : undefined
              }
            />
          )}
          {id === 'modeling' && (
            <>
              <CodeBlock code={cardinalitySql} />
              <p>
                Multiple terminals may be legitimate. A repeated device
                identifier is not automatically an error; compare it with the
                expected grain.
              </p>
              <h3>Circular does not mean incorrect.</h3>
              <CircularGraph />
            </>
          )}
          {id === 'transformation' && <CodeBlock code={antiJoinSql} />}
          {id === 'validation' && (
            <>
              <h3>Make quality testable.</h3>
              <CodeBlock code={duplicateSql} />
              <p className="caption">
                Duplicate keys violate the intended one-row-per-device grain in
                this synthetic devices table.
              </p>
              <CodeBlock code={referenceSql} />
              <p className="caption">
                Find non-null substation references that cannot be resolved.
              </p>
            </>
          )}
        </>
      )}
      <LearningApproach />
      <a
        className="panel-external"
        href="https://dev.brandontnova.com"
        target="_blank"
        rel="noreferrer"
      >
        Explore more of my work <ArrowUpRight size={15} />
      </a>
    </div>
  )
}
