# Byte Scouts • Omarchy Computer Club

A storm knocked out the camp lights. Join Ranger Pip and eight trail guides to repair the camp, one computer skill at a time. Follow a worked example, practice with a hint, then try a different challenge on your own. No countdowns or penalties.

![Byte Scouts camp](preview.png)

## Install

Requires Omarchy with shell plugins and a Chromium-based browser supported by `omarchy-launch-webapp`. Use a keyboard and mouse or touchpad.

```sh
omarchy plugin add https://github.com/elwoodradley/omarchy-byte-scouts-plugin
omarchy bar put io.github.elwoodradley.byte-scouts --section right
```

Click the tent on your bar. Pip offers three starting points on your first visit. Use Start here to see them again. Choose Fox, Owl, Cat or Bat on the map to keep separate saves. Start Adventure for the story, pick Academy for individual lessons, or choose Free play to explore. Open the Handbook for word riddles and keyboard practice.

![Choose a starting point](welcome.png)

## ScoutOS · 12 rescues

![ScoutOS practice desktop](scoutos.png)

Open camp mail and pick any rescue. Read the goal and follow the highlighted step in Pip’s checklist. **Watch Pip** previews the steps before you start. **Show me** replays the current step. Once the rescue is complete, choose **Prove it** for a question or go straight to the next rescue. You can always return to questions from Scout Challenges.

![Pip asks a question](prove-it.png)

Each rescue brings another light back to camp. Learn to tile windows, move between workspaces, make a journal, repair a weather station from a spare copy of its instructions, download the forecast, restore a lost invitation, find a hidden radio signal, organize pictures, decorate the desktop, write a log, search radio messages and ring the bell with a tiny script.

Try **Terminal Peak → Make a file · touch** to jump straight to the journal. Type `touch file.txt`, then `ls`. Open the file in Files, write a sentence in Editor and save it. Back in Terminal, type `cat file.txt` to see your own words.

![Reading the journal in two apps](journal.png)

Adventure, challenges, Ranger Missions and Free play share a practice drive for each scout. Use Settings → Restore camp supplies if a clue goes missing. The game keeps changed clues under new names.

Use the **on-screen Super button** to practice Omarchy shortcuts. Your physical Super key still controls the real desktop. Choose Keys → Practice 15 shortcuts to try guided challenges. ScoutOS is a simulation. Its mail, websites, store, clipboard, network and files stay inside the game. Screenshots are drawings of the game windows.

## Scout Challenges

Choose one of 12 skills from the map. Each has three questions and two hands-on tasks. Some questions ask you to type the missing part of a command. Others ask what happens next or why something went wrong. The game shuffles questions and answers and varies practice names. A wrong answer gives a clue and another try.

For example, after making your journal in Adventure, try **Scout Challenges → Making files → First desktop task**. Pip gives you a new filename. Remember which command makes the file and try it in Terminal.

## Ranger Missions

![Camp mail for Rangers](ranger.png)

Four letters give you a job to finish. Prepare a night desk, build a wildlife album, deliver the weather forecast or bring the midnight relay back online. Use the practice apps in any order the job allows. Try **Hint** and then **Stronger hint** for up to three levels of help. Reopen the same letter to resume. Practice files persist when you leave. Windows reopen on request.

## Mastery

Open **Scout Challenges → Mastery**. Each skill has five ranks. Play in any order and earlier ranks fill in as you complete their requirements.

| Rank | What to complete |
| --- | --- |
| Rookie | Guided rescue |
| Scout | Three questions, including the Adventure question |
| Explorer | First desktop task |
| Ranger | Linked Ranger Mission |
| Trail Master | Second desktop task |

Completed rescues from 0.4 count toward Rookie. Academy XP and badges have their own progress.

## Academy

Choose any trail or follow Pip’s route. Each trail ends with a rescue that unlocks after its other lessons. Use Hint when stuck or watch an example again. Read aloud appears when the browser offers a local English voice.

### 83 lessons across nine trails

| Trail | Lessons | Skills |
| --- | ---: | --- |
| Mouse Meadow | 8 | Hover, click, open menus, drag, scroll and select |
| Folder Forest | 12 | File types, folders, paths, naming, moving, copying and recovery |
| Copy Creek | 7 | Selections, clipboard, cut, paste, undo and redo |
| Search Summit | 6 | Name fragments, filters, dates and spelling |
| Photo Falls | 10 | Apps, windows, workspaces, screenshots, privacy and saving |
| Browser Bend | 12 | Addresses, tabs, search, trusted sources, downloads and permissions |
| Shortcut Lodge | 8 | Keyboard navigation, text editing and shortcuts |
| Penguin Pass | 10 | Linux, relative paths, dotfiles, permissions and shell prompts |
| Terminal Peak | 10 | Navigate a practice filesystem and recover the hidden tower code |

![Mouse Meadow](meadow.png)

### Terminal Peak

Pip explains the names behind commands, then asks scouts to remember them from the job they do. Try Campfire recall for a mixed review, or experiment in the Practice terminal. Type `help` for the command list.

![Learning cat](terminal.png)

The practice shell supports a small set of commands and simple names. It models folders, text files and common actions in memory. No typed command runs on the host. Each Academy exercise starts in a fresh camp. Some desktop lessons are simulated choices and others use real mouse and keyboard input. The game uses its own practice clipboard, browser and screenshot scene.

## Progress and privacy

Each first Academy completion earns 10 XP. Earn up to 830 XP, nine keepsakes and nine merit badges. Scout journal shows completed lessons and rank milestones. Scout card prints a membership card or graduation certificate. Original badges and certificates stay available after upgrading. New lessons have their own progress.

Progress stays in browser local storage for this game path. No accounts, analytics or online services. Opening game/index.html directly at a different path may use a separate save.

## Testing

From the repository root, run `node tests/drive.cjs` to check the simulated drive and shell. Then run `python -m http.server 18743 --bind 127.0.0.1` and open both [Academy checks](http://127.0.0.1:18743/tests/game.html) and [ScoutOS checks](http://127.0.0.1:18743/tests/os.html) in Chromium. Both use temporary in-memory saves.

## Remove

Run `omarchy plugin remove io.github.elwoodradley.byte-scouts`. Browser storage is managed separately.

MIT license. Audio helper adapted from the Omarchy Game Vibes template.
