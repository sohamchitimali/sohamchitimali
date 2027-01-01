
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% Compact Professional Resume Class
% Based on Trey Hunner's Resume Class
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%

\ProvidesClass{resume}[2026/12/02 Compact Resume Class]

%----------------------------------------------------------------------------------------
% DOCUMENT CONFIGURATION
%----------------------------------------------------------------------------------------

\LoadClass[9pt,letterpaper]{extarticle}

\RequirePackage{fix-cm}
\RequirePackage[fontsize=10.2pt]{fontsize}

\usepackage[parfill]{parskip}
\usepackage{array}
\usepackage{ifthen}

\usepackage[
    left=0.15in,
    right=0.25in,
    top=0.10in,
    bottom=0.05in
]{geometry}

\usepackage{hyperref}

\hypersetup{
    colorlinks=true,
    linkcolor=blue,
    filecolor=magenta,
    urlcolor=blue,
}

\pagestyle{empty}

%----------------------------------------------------------------------------------------
% GLOBAL FORMATTING
%----------------------------------------------------------------------------------------

\setlength{\parindent}{0pt}
\setlength{\parskip}{0pt}

% Default LaTeX text wrapping
% No forced wrapping or emergency stretch settings

\linespread{1.0}

%----------------------------------------------------------------------------------------
% HEADER COMMANDS
%----------------------------------------------------------------------------------------

\def \name#1{\def\@name{#1}}
\def \@name {}

\def \addressSep {$\diamond$}

\let \@addressone \relax
\let \@addresstwo \relax
\let \@addressthree \relax

\def \address #1{
  \@ifundefined{@addresstwo}{
    \def \@addresstwo {#1}
  }{
  \@ifundefined{@addressthree}{
    \def \@addressthree {#1}
  }{
    \def \@addressone {#1}
  }}
}

%----------------------------------------------------------------------------------------
% HEADER FORMATTING
%----------------------------------------------------------------------------------------

\def \printaddress #1{
  \begingroup
    \def \\ {\addressSep\ }
    \centerline{\small #1}
  \endgroup
  \par
  \addressskip
}

\def \printname {
  \begingroup
    \hfil{\MakeUppercase{\namesize\bfseries \@name}}\hfil
    \nameskip\break
  \endgroup
}

%----------------------------------------------------------------------------------------
% PRINT HEADER
%----------------------------------------------------------------------------------------

\def\namesize{\fontsize{18}{20}\selectfont}

\let\ori@document=\document

\renewcommand{\document}{
  \ori@document

  \printname

  \@ifundefined{@addressone}{}{
    \printaddress{\@addressone}}

  \@ifundefined{@addresstwo}{}{
    \printaddress{\@addresstwo}}

  \@ifundefined{@addressthree}{}{
    \printaddress{\@addressthree}}
}

%----------------------------------------------------------------------------------------
% SECTION FORMATTING
%----------------------------------------------------------------------------------------

\newenvironment{rSection}[1]{

  \par
  \vspace{0.55em}

  \noindent
  {\normalsize\bfseries\MakeUppercase{#1}}

  \par
  \vspace{0.4em}

  \hrule

  \vspace{0.4em}

  \begin{list}{}{
    \setlength{\leftmargin}{0em}
    \setlength{\rightmargin}{0em}
    \setlength{\itemsep}{0pt}
    \setlength{\topsep}{0pt}
    \setlength{\parsep}{0pt}
    \setlength{\partopsep}{0pt}
  }

  \item[]

}{
  \end{list}
  \par
  \vspace{0.15em}
}

%----------------------------------------------------------------------------------------
% WORK EXPERIENCE FORMATTING
%----------------------------------------------------------------------------------------

\newenvironment{rSubsection}[4]{

  \noindent
  {\bfseries #1}
  \hfill
  {#2}

  \ifthenelse{\equal{#3}{}}{}{
    \par
    {\em #3}
    \hfill
    {\em #4}
  }

  \par
  \vspace{0.08em}

  \begin{list}{$\cdot$}{
    \setlength{\leftmargin}{1em}
    \setlength{\rightmargin}{0em}
    \setlength{\itemsep}{0.05em}
    \setlength{\topsep}{0pt}
    \setlength{\parsep}{0pt}
    \setlength{\partopsep}{0pt}
  }

}{
  \end{list}
  \vspace{0.15em}
}

%----------------------------------------------------------------------------------------
% SPACING CONFIGURATION
%----------------------------------------------------------------------------------------

\def\addressskip{\vspace{-0.1em}}
\def\nameskip{\vspace{0.1em}}

\def\sectionlineskip{\vspace{0.2em}}
\def\sectionskip{\vspace{0.25em}}

%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
% END OF RESUME CLASS
%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
