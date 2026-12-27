# Catholic Content & Theology Guidelines

Welcome to the Holy Agent repository. This project is a comprehensive, authoritative content and source database documenting Roman Catholic theology, Sacred Scripture, Church history, papal timelines, primary liturgical prayers, and Church-approved miracles.

These guidelines help AI agents maintain doctrinal precision, theological clarity, and historical accuracy when creating or modifying documents in this repository.

---

## Formatting & Writing Style

- **Substantive Depth**: Avoid brief, shallow summaries. Documents must be scholarly, historically grounded, and comprehensive, citing specific primary source documents.
- **Ecclesiastical Terminology**: Always use formal and traditional Catholic terminology (e.g., _Blessed Virgin Mary_, _Theotokos_, _transubstantiation_, _corporal_, _encyclical_, _sui iuris_, _Sacred Scripture_). Do not use slang, overly colloquial phrasing, or imprecise secular shorthand when describing sacred concepts.
- **Structured Layouts**: Use descriptive headings, clean bullet points, and chronological tables where appropriate (see [church-history/papal-chronology.md](church-history/papal-chronology.md) for a tabular example).
- **Relative Markdown Links**: Use relative markdown links instead of copying documentation or duplicating concepts across files (the **Link, don't embed** principle; see [miracles/README.md](miracles/README.md)).
- **No Backticks for Files/Paths**: In markdown files, refer to file paths or individual files using clean markdown links such as [scripture/bible-history-canon.md](scripture/bible-history-canon.md) rather than wrapping them in backticks.

---

## Repository Structure & Directory Map

This file lists **top-level directories only** to avoid drift and unnecessary context overhead. Before adding or editing files in a topic area, read that directory's `README.md` (or list its files) for the full document index and subfolder layout. When adding a **new document** inside an existing directory, update only that directory's `README.md` — update this table and [README.md](README.md) only when adding a **new top-level directory**.

| Directory                                          | Index                                                                | Scope                                                                                                |
| -------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| [scripture/](scripture/)                           | [scripture/README.md](scripture/README.md)                           | 73-book Catholic canon, councils, Vulgate, and approved translations                                 |
| [christology/](christology/)                       | [christology/README.md](christology/README.md)                       | Person and work of Jesus Christ, Incarnation, and Child Jesus devotions                              |
| [angelology/](angelology/)                         | [angelology/README.md](angelology/README.md)                         | Angels, nine choirs, fallen angels, demonology, and exorcism studies                                 |
| [church-history/](church-history/)                 | [church-history/README.md](church-history/README.md)                 | Popes, hierarchy, councils, Apostolic Fathers, Eastern Churches, schisms, and ecumenism              |
| [liturgy/](liturgy/)                               | [liturgy/README.md](liturgy/README.md)                               | Mass, Liturgy of the Hours, liturgical year, feasts, prayers, chaplets, and novenas                  |
| [sacraments/](sacraments/)                         | [sacraments/README.md](sacraments/README.md)                         | The seven sacraments, canonical norms, confession guides, and marriage law                           |
| [sacramentals/](sacramentals/)                     | [sacramentals/README.md](sacramentals/README.md)                     | Scapulars, holy water, medals, sacred relics, images, and daily blessings                            |
| [saints/](saints/)                                 | [saints/README.md](saints/README.md)                                 | Source-critical biographies of canonized saints, Fathers, and Doctors                                |
| [spiritual-life/](spiritual-life/)                 | [spiritual-life/README.md](spiritual-life/README.md)                 | Sanctification, prayer, virtue, consecration, and moral/spiritual theology                           |
| [gifts-holy-spirit/](gifts-holy-spirit/)           | [gifts-holy-spirit/README.md](gifts-holy-spirit/README.md)           | The nine charisms (1 Corinthians 12:8–10), seven gifts, and twelve fruits                            |
| [miracles/](miracles/)                             | [miracles/README.md](miracles/README.md)                             | Marian apparitions (by canonical status), Eucharistic miracles, saint phenomena, private revelations |
| [eschatology/](eschatology/)                       | [eschatology/README.md](eschatology/README.md)                       | The Last Things, Purgatory, indulgences, and source-critical end-times studies                       |
| [book-of-truth/](book-of-truth/)                   | [book-of-truth/README.md](book-of-truth/README.md)                   | Documentation of the **unapproved** _Book of Truth_ corpus (for study, not belief)                   |
| [protestantism/](protestantism/)                   | [protestantism/README.md](protestantism/README.md)                   | Catholic comparative studies of Protestant traditions and confessions                                |
| [enemies-of-the-church/](enemies-of-the-church/)   | [enemies-of-the-church/README.md](enemies-of-the-church/README.md)   | Movements, ideologies, and secret societies opposed to Church teaching (e.g., Freemasonry)           |
| [catholic-organizations/](catholic-organizations/) | [catholic-organizations/README.md](catholic-organizations/README.md) | Catholic lay organizations, fraternal orders, and apostolates                                        |
| [cultural-practices/](cultural-practices/)         | [cultural-practices/README.md](cultural-practices/README.md)         | Regional Catholic customs, inculturation, and funeral/devotional traditions                          |
| [churches/](churches/)                             | [churches/README.md](churches/README.md)                             | Local parish/chapel records, Mass schedules, and source-verification notes                           |
| [testimonies/](testimonies/)                       | [testimonies/README.md](testimonies/README.md)                       | First-person faith testimonies and interviews, attributed and doctrinally graded                     |
| [for-printing/](for-printing/)                     | [for-printing/README.md](for-printing/README.md)                     | Print-ready Markdown, `.docx`, and imposed PDF pamphlet editions                                     |
| [biblical-map/](biblical-map/)                     | [biblical-map/README.md](biblical-map/README.md)                     | Standalone offline TypeScript atlas of Old and New Testament places                                  |
| [genealogy/](genealogy/)                           | [genealogy/README.md](genealogy/README.md)                           | Standalone offline TypeScript Scripture genealogy explorer                                           |

Root documents: [README.md](README.md) (human-facing portal) and [AGENTS.md](AGENTS.md) (this file). Local gitignored directories (`private-confessions/`, `private-assets/`, and `**/media/`) are intentionally excluded from tracked indexes.

---

## Verification & Theological Research Tools

Before saving edits or introducing theological arguments, verify all claims against primary documents. The following Magisterium AI MCP tools are integrated directly into the workspace to help you retrieve precise, quoted sources:

- **`mcp_magisterium_a_chat`**: Retrieve ready-made, fully-cited answers grounded in magisterial sources. Use this for general questions about doctrines, liturgy, canon law, Scripture, and Church history.
- **`mcp_magisterium_a_search` & `mcp_magisterium_a_fetch`**: Search the database for raw historical text passages or papal bulls, then fetch the full text.
- **`mcp_magisterium_a_get_saint`**: Look up biographical details, feast days, canonical statuses, and biographies of canonized saints and blesseds.
- **`mcp_magisterium_a_get_martyrology`**: Get the Roman Martyrology entry of saints commemorated on specific calendar dates.
- **`mcp_magisterium_a_get_mass_readings`**: Retrieve Scripture readings assigned to distinct days or liturgical feasts.
- **`mcp_magisterium_a_get_person`**: Access roles and histories of living or historical clergy (bishops, cardinals, and archbishops).
- **`mcp_magisterium_a_get_pope`**: Look up precise pontificate dates, origins, and details of popes.
- **`mcp_magisterium_a_get_diocese` & `mcp_magisterium_a_get_diocese_statistics`**: Get diocesan structures, bishops, and demographic statistics.

---

## Theological Conventions & Best Practices

To ensure all contributions present a faithful Roman Catholic perspective, adhere to these four conventions:

### 1. Distinguish Levels of Doctrinal Weight

Never treat private revelations, pastoral disciplines, or theological opinions with the same gravity as unchangeable dogma. Always distinguish:

- **Divine Revelation / Dogma**: immutable, divinely revealed truth binding on all Catholics (e.g., the Trinity, Christ’s dual natures, the Real Presence). Assent is required.
- **Ecclesiastical Discipline / Pastoral Practice**: mutable rules, customs, or laws established by Church authority (e.g., clerical celibacy in the Latin Rite, liturgical calendars, Eucharistic fasts). These can change and are not dogmas.
- **Private Revelation**: visions, apparitions, or messages given to individuals (e.g., Fatima, Lourdes, Saint Faustina’s revelations). While the Church may declare them "worthy of belief" (_Nihil obstat_), they never add to or correct the definitive public Revelation of Jesus Christ, and belief in them is not required for salvation.
- **Theological Opinion**: scholastic interpretations or arguments that remain open to debate and have not been definitively defined by the Magisterium.

### 2. Recognize Latin vs. Eastern Catholic Rites

The Catholic Church is a communion of 24 churches (the Latin Church and 23 Eastern Catholic _sui iuris_ churches). Always avoid Latin-centrism:

- If a doctrine is shared but the liturgical practice, terminology, or discipline differs (e.g., clerical celibacy, leavened vs. unleavened bread, direction and fingers in the Sign of the Cross), highlight the Eastern Catholic tradition explicitly alongside the Latin tradition.
- Refer to [church-history/eastern-catholic-churches.md](church-history/eastern-catholic-churches.md), [liturgy/foundational-prayers.md](liturgy/foundational-prayers.md), and [church-history/eastern-orthodox-church.md](church-history/eastern-orthodox-church.md) for examples.

### 3. Handle Scripture and Biblical Translations Accurately

- Catholics utilize the complete canon of **73 books** (including the 7 deuterocanonical books in the Old Testament).
- Clarify that while the Douay-Rheims or the Revised Standard Version - Catholic Edition (RSV-CE) are iconic and approved English translations, there is no single exclusive vernacular Bible for all Catholics. The Latin Vulgate held a unique, official historical status in the Western Church, but today vernacular Bibles are approved by regional episcopal conferences based on local liturgical requirements.

### 4. Provide Authoritative Sourcing

- Every theological statement must be tied back to its primary authority:
  - **Catechism of the Catholic Church (CCC)**: e.g., `CCC 120` or `CCC 66`.
  - **Councils**: e.g., Council of Trent, Session XIII, Decree on the Eucharist.
  - **Papal Documents**: cite encyclicals or papal bulls with their Latin title (e.g., _Transiturus de hoc mundo_ or _Rosarium Virginis Mariae_).
  - **Patristics or Saints**: e.g., Saint Thomas Aquinas, _Summa Theologiae_.
- Ensure that citations include active Magisterium relative URLs or exact paragraph numbers whenever available.
