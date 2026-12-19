export default [
  {
    "id": "01",
    "type": "choice",
    "instruction": "Choose the correct answer.",
    "prompt": "She ___ the Christmas tree.",
    "options": [
      {
        "id": 0,
        "text": "are decorating"
      },
      {
        "id": 1,
        "text": "is decorating"
      },
      {
        "id": 2,
        "text": "am decorating"
      }
    ],
    "image": "assets/tasks/task-01.webp",
    "hint": "She means one girl.",
    "explanation": "She + is + decorating.",
    "correctOptionId": 1
  },
  {
    "id": "02",
    "type": "choice",
    "instruction": "Choose the missing word.",
    "prompt": "They ___ making a snowman.",
    "options": [
      {
        "id": 0,
        "text": "are"
      },
      {
        "id": 1,
        "text": "is"
      },
      {
        "id": 2,
        "text": "am"
      }
    ],
    "image": "assets/tasks/task-02.webp",
    "hint": "They means more than one.",
    "explanation": "They + are + making.",
    "correctOptionId": 0
  },
  {
    "id": "03",
    "type": "choice",
    "instruction": "True or false?",
    "prompt": "The cat is eating.",
    "options": [
      {
        "id": 0,
        "text": "True"
      },
      {
        "id": 1,
        "text": "False"
      }
    ],
    "image": "assets/tasks/task-03.webp",
    "hint": "Look at the cat’s eyes.",
    "explanation": "The cat is sleeping, not eating.",
    "correctOptionId": 1
  },
  {
    "id": "04",
    "type": "choice",
    "instruction": "What is he doing?",
    "prompt": "Look at the picture.",
    "options": [
      {
        "id": 0,
        "text": "He is making cookies."
      },
      {
        "id": 1,
        "text": "He is drinking milk."
      },
      {
        "id": 2,
        "text": "He is eating cookies."
      }
    ],
    "image": "assets/tasks/task-04.webp",
    "hint": "Look at his mouth.",
    "explanation": "He is eating a cookie.",
    "correctOptionId": 2
  },
  {
    "id": "05",
    "type": "order",
    "instruction": "Make a sentence.",
    "prompt": "Build a sentence.",
    "options": [
      {
        "id": 0,
        "text": "wrapping"
      },
      {
        "id": 1,
        "text": "elves"
      },
      {
        "id": 2,
        "text": "presents"
      },
      {
        "id": 3,
        "text": "are"
      },
      {
        "id": 4,
        "text": "The"
      }
    ],
    "image": "assets/tasks/task-05.webp",
    "hint": "Start with the people.",
    "explanation": "The elves + are + wrapping presents.",
    "correctTokens": [
      4,
      1,
      3,
      0,
      2
    ],
    "end": "."
  },
  {
    "id": "06",
    "type": "choice",
    "instruction": "Choose the correct answer.",
    "prompt": "I ___ wearing a warm hat.",
    "options": [
      {
        "id": 0,
        "text": "is"
      },
      {
        "id": 1,
        "text": "am"
      },
      {
        "id": 2,
        "text": "are"
      }
    ],
    "image": "assets/tasks/task-06.webp",
    "hint": "Who is speaking?",
    "explanation": "I + am + wearing.",
    "correctOptionId": 1
  },
  {
    "id": "07",
    "type": "choice",
    "instruction": "Choose the correct answer.",
    "prompt": "The dog ___ running. It is sleeping.",
    "options": [
      {
        "id": 0,
        "text": "isn't"
      },
      {
        "id": 1,
        "text": "aren't"
      },
      {
        "id": 2,
        "text": "am not"
      }
    ],
    "image": "assets/tasks/task-07.webp",
    "hint": "One dog. Make it negative.",
    "explanation": "The dog is one animal. Use isn't for a negative sentence.",
    "correctOptionId": 0
  },
  {
    "id": "08",
    "type": "choice",
    "instruction": "What are they doing?",
    "prompt": "Look at the picture.",
    "options": [
      {
        "id": 0,
        "text": "They are skiing."
      },
      {
        "id": 1,
        "text": "They are skating."
      },
      {
        "id": 2,
        "text": "They are dancing."
      }
    ],
    "image": "assets/tasks/task-08.webp",
    "hint": "Look at their feet.",
    "explanation": "They are on ice skates. They are skating.",
    "correctOptionId": 1
  },
  {
    "id": "09",
    "type": "choice",
    "instruction": "Choose the correct answer.",
    "prompt": "___ the girl reading a book?",
    "options": [
      {
        "id": 0,
        "text": "Are"
      },
      {
        "id": 1,
        "text": "Am"
      },
      {
        "id": 2,
        "text": "Is"
      }
    ],
    "image": "assets/tasks/task-09.webp",
    "hint": "Ask about one girl.",
    "explanation": "Start a question with Is when the subject is one girl.",
    "correctOptionId": 2
  },
  {
    "id": "10",
    "type": "order",
    "instruction": "Make a sentence.",
    "prompt": "Build a sentence.",
    "options": [
      {
        "id": 0,
        "text": "drinking"
      },
      {
        "id": 1,
        "text": "not"
      },
      {
        "id": 2,
        "text": "The boy"
      },
      {
        "id": 3,
        "text": "tea"
      },
      {
        "id": 4,
        "text": "is"
      }
    ],
    "image": "assets/tasks/task-10.webp",
    "hint": "Put not after the helper.",
    "explanation": "Use is + not + verb-ing.",
    "correctTokens": [
      2,
      4,
      1,
      0,
      3
    ],
    "end": "."
  },
  {
    "id": "11",
    "type": "choice",
    "instruction": "Choose the correct answer.",
    "prompt": "One reindeer ___ eating carrots.",
    "options": [
      {
        "id": 0,
        "text": "is"
      },
      {
        "id": 1,
        "text": "are"
      },
      {
        "id": 2,
        "text": "am"
      }
    ],
    "image": "assets/tasks/task-11.webp",
    "hint": "Count the animals.",
    "explanation": "One reindeer + is + eating.",
    "correctOptionId": 0
  },
  {
    "id": "12",
    "type": "choice",
    "instruction": "True or false?",
    "prompt": "The elves are dancing.",
    "options": [
      {
        "id": 0,
        "text": "True"
      },
      {
        "id": 1,
        "text": "False"
      }
    ],
    "image": "assets/tasks/task-12.webp",
    "hint": "Look at their feet.",
    "explanation": "Both elves are dancing.",
    "correctOptionId": 0
  },
  {
    "id": "13",
    "type": "choice",
    "instruction": "Choose the correct answer.",
    "prompt": "Mum is ___ a cake.",
    "options": [
      {
        "id": 0,
        "text": "make"
      },
      {
        "id": 1,
        "text": "makes"
      },
      {
        "id": 2,
        "text": "making"
      }
    ],
    "image": "assets/tasks/task-13.webp",
    "hint": "What ending comes after is?",
    "explanation": "After is, use the -ing form: making.",
    "correctOptionId": 2
  },
  {
    "id": "14",
    "type": "choice",
    "instruction": "Choose the correct answer.",
    "prompt": "___ the children opening their presents?",
    "options": [
      {
        "id": 0,
        "text": "Are"
      },
      {
        "id": 1,
        "text": "Is"
      },
      {
        "id": 2,
        "text": "Am"
      }
    ],
    "image": "assets/tasks/task-14.webp",
    "hint": "Children means more than one.",
    "explanation": "The word children is plural. Start the question with Are.",
    "correctOptionId": 0
  },
  {
    "id": "15",
    "type": "order",
    "instruction": "Make a question.",
    "prompt": "Build a question.",
    "options": [
      {
        "id": 0,
        "text": "Santa"
      },
      {
        "id": 1,
        "text": "flying"
      },
      {
        "id": 2,
        "text": "Is"
      }
    ],
    "image": "assets/tasks/task-15.webp",
    "hint": "Start with a helping verb.",
    "explanation": "Is + Santa + flying?",
    "correctTokens": [
      2,
      0,
      1
    ],
    "end": "?"
  }
]