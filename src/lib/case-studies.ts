import type { PageMeta } from '@/lib/page-meta';

/**
 * Case studies: finished work with measured results.
 *
 * Numbers come from saved results only. The page, the SVG charts
 * (scripts/build-case-study-images.mjs) and test/case-studies.test.ts all read
 * the counts below, so a chart can never disagree with the text.
 */

export interface CaseStudyImage {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
}

export interface Predictor {
  name: string;
  /** What it does, in plain words. */
  rule: string;
  accuracy: string;
  caught: number;
  missed: number;
  falseAlarms: number;
  f1: string;
}

export type Block =
  | { type: 'p'; text: string }
  | { type: 'code'; text: string }
  | { type: 'insight'; text: string }
  | { type: 'questions'; items: Array<{ question: string; why: string }> }
  | { type: 'scores'; items: Predictor[] }
  | { type: 'links'; items: Array<{ label: string; href: string }> }
  | { type: 'figure'; image: CaseStudyImage };

export interface CaseStudy {
  slug: string;
  area: string;
  /** ISO dates. */
  published: string;
  updated: string;
  meta: PageMeta;
  summary: string;
  facts: Array<{ label: string; value: string }>;
  insights: string[];
  cover: CaseStudyImage & { png: string };
  intro: Block[];
  sections: Array<{ id: string; heading: string; blocks: Block[] }>;
  /** schema.org nodes for the open dataset and code behind the study. */
  dataset: { name: string; description: string; url: string; sameAs: string[]; license: string; created: string };
  code: { name: string; url: string; language: string };
  related: { href: string; label: string };
}

export const CASE_STUDIES_PATH = '/case-studies';

export const CASE_STUDIES_INDEX_META: PageMeta = {
  title: 'Case Studies',
  seoTitle: 'AI Case Studies with Real Test Counts | Zubair Hussain',
  ogTitle: 'AI Case Studies: What Worked, What Lost, and the Counts Behind It',
  twitterTitle: 'AI Case Studies That Show the Misses and the False Alarms Too',
  excerpt: 'Finished AI work with the counts, the misses and the tests it lost.',
  seoDescription:
    'AI case studies by Zubair Hussain, written for founders: what a model catches, what it misses, how often it raises a false alarm, and where it loses.',
  ogDescription:
    'Written for founders who are paying for an AI feature. Each case study shows the counts behind the score, the limits of the data and the tests the model lost.',
  keywords: [
    'AI case studies',
    'machine learning case study',
    'AI model evaluation',
    'AI developer for startups',
    'Zubair Hussain case studies',
  ],
};

/** The test set: 60,000 simulated cases, of which 2,149 fail in the next 10 steps. */
export const TRAINGUARD_TEST = { cases: 60_000, failures: 2_149 };

export const TRAINGUARD_PREDICTORS: Predictor[] = [
  {
    name: 'return False',
    rule: 'Always says “no failure”',
    accuracy: '96.4%',
    caught: 0,
    missed: 2_149,
    falseAlarms: 0,
    f1: '0',
  },
  {
    name: 'One-number rule',
    rule: 'Flags slow steps',
    accuracy: '86.0%',
    caught: 2_079,
    missed: 70,
    falseAlarms: 8_354,
    f1: '0.330',
  },
  {
    name: 'TrainGuard-v1',
    rule: 'Trained neural network',
    accuracy: '99.7%',
    caught: 2_040,
    missed: 109,
    falseAlarms: 71,
    f1: '0.958',
  },
];

/** The task the model lost: F1 on "is this run marked as reproducible?" */
export const TRAINGUARD_LOSS = { alwaysYes: '0.831', model: '0.822' };

const IMG = '/images/case-studies';

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'ai-accuracy-vs-f1-score',
    area: 'AI engineering · Model evaluation',
    published: '2026-12-23',
    updated: '2026-12-23',
    meta: {
      title: 'How one line of code scored 96.4% accuracy and caught nothing',
      breadcrumb: 'AI accuracy case study',
      seoTitle: 'Accuracy vs F1 Score: An AI Case Study | Zubair Hussain',
      ogTitle: 'How one line of code scored 96.4% accuracy and caught nothing',
      twitterTitle: 'Your AI vendor says 96% accurate. Ask these 5 questions.',
      excerpt: 'Why a 96.4% accurate predictor caught 0 of 2,149 simulated failures, and what to ask an AI vendor.',
      seoDescription:
        'AI model evaluation case study: one line of code scored 96.4% accuracy on simulated data and caught 0 of 2,149 failures. 5 questions to ask before you pay.',
      ogDescription:
        'Accuracy can hide a model that finds nothing. A case study on simulated data, with the misses, the false alarms and the test my own model lost.',
      twitterDescription:
        'One line of code: 96.4% accurate on simulated data, 0 failures caught. What to ask before you pay for an AI feature.',
      keywords: [
        'accuracy vs F1 score',
        'accuracy paradox',
        'AI model evaluation',
        'machine learning case study',
        'imbalanced data',
        'false positives and false negatives',
        'questions to ask an AI vendor',
        'how to evaluate an AI feature',
        'ML training failure prediction',
        'synthetic telemetry dataset',
        'TrainGuard-10M',
        'hire AI developer',
      ],
    },
    summary:
      'I built an open dataset of simulated machine learning training runs and a model that predicts which runs are about to fail. Then I scored the model against a line of code that does nothing.',
    facts: [
      { label: 'Dataset', value: 'TrainGuard-10M: 10 million simulated rows from 100,000 simulated training runs' },
      { label: 'Test', value: '60,000 simulated test cases from 10,000 runs the model never saw' },
      { label: 'Question', value: 'After 16 steps of a run, will it fail in the next 10?' },
      { label: 'Model', value: 'TrainGuard-v1, 1,484,293 parameters, built in PyTorch' },
    ],
    insights: [
      'Accuracy can look high simply because the thing you care about is rare.',
      'The predictor with the lowest accuracy caught the most failures.',
      'False alarms decide whether a team can use a model. The simple rule raised 8,354 and the trained model raised 71.',
      'My model lost one of its five tests to a rule that needs no training.',
    ],
    cover: {
      src: `${IMG}/ai-accuracy-vs-f1-score.svg`,
      png: `${IMG}/ai-accuracy-vs-f1-score.png`,
      alt: 'The line of code “return False” scored 96.4% accuracy and caught 0 of 2,149 failures in a simulated test.',
      caption: 'One line of code, scored on 60,000 simulated test cases.',
      width: 1200,
      height: 630,
    },
    intro: [
      { type: 'code', text: 'return False' },
      {
        type: 'p',
        text: 'That line is a failure predictor for machine learning training runs. Whatever you show it, it answers “no failure”. I scored it on 60,000 simulated test cases and it was right 96.4% of the time, without catching a single failure.',
      },
      {
        type: 'p',
        text: 'On a sales page, 96.4% would look good. If you’re paying someone to build an AI feature, it’s worth knowing how a number like that can come from something useless.',
      },
    ],
    sections: [
      {
        id: 'where-the-accuracy-comes-from',
        heading: 'Where the 96.4% comes from',
        blocks: [
          {
            type: 'p',
            text: 'In 2,149 of the 60,000 cases, or 3.6%, the run fails within the next 10 steps. A predictor that always says “no failure” gets those 2,149 wrong and everything else right, so its accuracy is high because failures are rare.',
          },
          {
            type: 'figure',
            image: {
              src: `${IMG}/ai-accuracy-imbalanced-data.svg`,
              alt: 'Grid of 1,000 squares showing imbalanced data: 36 squares are runs that fail in the next 10 steps, or 3.6%, and the rest are runs that do not fail.',
              caption: 'Always answering “no failure” is right for every pale square and wrong for every dark one.',
              width: 720,
              height: 500,
            },
          },
          {
            type: 'p',
            text: 'This is known as the accuracy paradox, and it happens with any rare event. If 1 in 100 payments is fraudulent, a system that approves every payment is 99% accurate and stops no fraud.',
          },
        ],
      },
      {
        id: 'less-accurate-rule',
        heading: 'A less accurate rule that finds the failures',
        blocks: [
          {
            type: 'p',
            text: 'I also tested a rule that looks at one number, how long the latest training step took, and predicts a failure when that step is slow. Its accuracy was 86.0%, well below the line that does nothing. Going by accuracy alone, I would have thrown it out.',
          },
          {
            type: 'figure',
            image: {
              src: `${IMG}/ai-accuracy-vs-failures-caught.svg`,
              alt: 'Bar charts comparing accuracy with failures caught. return False: 96.4% accuracy, 0 caught. One-number rule: 86.0%, 2,079 caught. TrainGuard-v1: 99.7%, 2,040 caught, out of 2,149 simulated failures.',
              caption: 'Accuracy puts the do-nothing line ahead of a rule that catches 2,079 failures.',
              width: 720,
              height: 530,
            },
          },
          {
            type: 'p',
            text: 'It caught 2,079 of the 2,149 failures and missed 70. Its problem is the 8,354 false alarms, about four for every failure it caught. I’d expect a team getting those alerts to stop reading them. You can’t see either of those facts in the 86.0%.',
          },
        ],
      },
      {
        id: 'trained-model',
        heading: 'The trained model',
        blocks: [
          {
            type: 'p',
            text: 'TrainGuard-v1 is a small neural network I trained to make the same prediction. It caught 2,040 of the 2,149 failures, missed 109 and raised 71 false alarms.',
          },
          {
            type: 'figure',
            image: {
              src: `${IMG}/ai-false-alarms-comparison.svg`,
              alt: 'Bar chart of simulated test results. One-number rule: 2,079 caught, 70 missed, 8,354 false alarms. TrainGuard-v1: 2,040 caught, 109 missed, 71 false alarms.',
              caption: 'Both catch a similar number of failures. The false alarms are what separates them.',
              width: 720,
              height: 500,
            },
          },
          {
            type: 'p',
            text: 'The simple rule caught slightly more, but I’d still take the model, because 71 false alarms is a manageable number and 8,354 isn’t. If a missed failure cost you far more than a wasted check, you might reasonably choose the rule.',
          },
          {
            type: 'p',
            text: 'The model’s accuracy was 99.7%. Next to 96.4% that looks like a modest improvement, yet one of them catches 2,040 failures and the other catches none.',
          },
        ],
      },
      {
        id: 'accuracy-vs-f1-score',
        heading: 'Accuracy vs F1 score',
        blocks: [
          {
            type: 'p',
            text: 'A score called F1 does separate them. It runs from 0 to 1 and drops when a model misses real cases or raises false alarms. The one-line version gets 0, the simple rule gets 0.330 and the trained model gets 0.958.',
          },
          { type: 'scores', items: TRAINGUARD_PREDICTORS },
          {
            type: 'insight',
            text: 'If a vendor gives you one number for a rare event, ask for F1 and the counts behind it.',
          },
        ],
      },
      {
        id: 'where-my-model-lost',
        heading: 'Where my model lost',
        blocks: [
          {
            type: 'p',
            text: 'The model makes five predictions, and on one of them it lost to a rule that needs no training. The task is to say whether a run is marked as reproducible. Always answering “yes” gets an F1 of 0.831. My model gets 0.822.',
          },
          {
            type: 'figure',
            image: {
              src: `${IMG}/ai-model-vs-baseline-f1.svg`,
              alt: 'F1 scores on simulated data. Failure prediction: return False 0, one-number rule 0.330, TrainGuard-v1 0.958. Run reproducibility: always yes 0.831, TrainGuard-v1 0.822.',
              caption: 'The same model wins clearly on one task and loses narrowly on another.',
              width: 720,
              height: 500,
            },
          },
          {
            type: 'p',
            text: 'That label is mostly random by design, so there was little to learn. I published the result alongside the others. When a report shows a model winning at everything, I want to know what was left out.',
          },
        ],
      },
      {
        id: 'questions-to-ask-an-ai-vendor',
        heading: 'What to ask before you pay for an AI feature',
        blocks: [
          { type: 'p', text: 'You don’t need a technical background for any of these.' },
          {
            type: 'questions',
            items: [
              {
                question: 'What would “always say no” score on this data?',
                why: 'If it’s close to the model’s score, the accuracy figure tells you very little.',
              },
              {
                question: 'Out of 100 real cases, how many does it catch?',
                why: 'Ask for the counts behind any percentage.',
              },
              {
                question: 'How many false alarms will my team get in a week?',
                why: 'Someone has to check each one.',
              },
              {
                question: 'Was it tested on data it had never seen?',
                why: 'Testing a model on its own training data is like giving a student the answers before the exam.',
              },
              {
                question: 'Where does it lose to something simpler?',
                why: 'A builder who has checked will have an answer.',
              },
            ],
          },
        ],
      },
      {
        id: 'limits',
        heading: 'What these results don’t show',
        blocks: [
          {
            type: 'p',
            text: 'All of my data is simulated. I wrote the program that generates the training runs and their failures, so the model learned the patterns in my simulator. The scores come from one training run and don’t show how the model would do on real systems. The comparison with a do-nothing rule is the part you can reuse on your own data.',
          },
        ],
      },
      {
        id: 'try-it',
        heading: 'Try it yourself',
        blocks: [
          { type: 'p', text: 'The 10 million simulated rows, the trained model and all the code are open:' },
          {
            type: 'links',
            items: [
              { label: 'Code on GitHub', href: 'https://github.com/Zubair-hussain/TrainGuard-10M' },
              { label: 'Dataset on Hugging Face', href: 'https://huggingface.co/datasets/zubairH123/TrainGuard-10M' },
              { label: 'Model on Hugging Face', href: 'https://huggingface.co/zubairH123/TrainGuard-v1' },
              { label: 'Dataset on Kaggle', href: 'https://www.kaggle.com/datasets/zubairhussain786/trainguard-10m' },
            ],
          },
          {
            type: 'p',
            text: 'If you beat 0.958, tell me how you did it. And if someone has sold you an accuracy figure that fell apart when you looked closer, I’d like to hear about it.',
          },
        ],
      },
    ],
    dataset: {
      name: 'TrainGuard-10M',
      description:
        'Open synthetic dataset of 10 million simulated telemetry rows from 100,000 simulated machine learning training runs, for failure prediction research. All data is simulated.',
      url: 'https://huggingface.co/datasets/zubairH123/TrainGuard-10M',
      sameAs: [
        'https://www.kaggle.com/datasets/zubairhussain786/trainguard-10m',
        'https://github.com/Zubair-hussain/TrainGuard-10M',
      ],
      license: 'https://www.apache.org/licenses/LICENSE-2.0',
      created: '2026-12-21',
    },
    code: {
      name: 'TrainGuard-10M source code',
      url: 'https://github.com/Zubair-hussain/TrainGuard-10M',
      language: 'Python',
    },
    related: {
      href: '/research/ai-agent-failure-prediction-benchmark',
      label: 'Why AI agents fail: the 1,000-task benchmark plan',
    },
  },
];

export function getCaseStudy(slug: string): CaseStudy | undefined {
  return CASE_STUDIES.find((study) => study.slug === slug);
}
