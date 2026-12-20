param([switch]$TestAudio)
$ErrorActionPreference='Stop'
[Console]::InputEncoding = [Text.UTF8Encoding]::new($false)
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
Add-Type -AssemblyName System.Speech
$culture=[Globalization.CultureInfo]::GetCultureInfo('en-US')
$engine=[System.Speech.Recognition.SpeechRecognitionEngine]::new($culture)
$spec=Get-Content -Raw (Join-Path $PSScriptRoot 'wake.json') | ConvertFrom-Json
$rawWake=[Console]::In.ReadToEnd()
if ([string]::IsNullOrWhiteSpace($rawWake)) {
  $prefixes=@('hey akshay','hi akshay','hello akshay','okay akshay','ok akshay')
} else {
  $parsed=$rawWake | ConvertFrom-Json
  $prefixes=@($parsed | Where-Object { $_ -is [string] -and $_ -match '^[\p{L}0-9 .''-]{2,48}$' })
  if ($prefixes.Count -eq 0) {
    $prefixes=@('hey akshay','hi akshay','hello akshay','okay akshay','ok akshay')
  }
}
$phrases=[Collections.Generic.List[string]]::new()
foreach($prefix in $prefixes){$phrases.Add($prefix)}
foreach($cmd in $spec.commands.PSObject.Properties.Value){
  foreach($phrase in $cmd){
    $phrases.Add($phrase)
    foreach($prefix in $prefixes){$phrases.Add("$prefix $phrase")}
  }
}
$grammar=[System.Speech.Recognition.GrammarBuilder]::new()
$grammar.Culture=$culture
$grammar.Append([System.Speech.Recognition.Choices]::new($phrases.ToArray()))
$engine.LoadGrammar([System.Speech.Recognition.Grammar]::new($grammar))
try {
 if($TestAudio){
   $voice=[System.Speech.Synthesis.SpeechSynthesizer]::new()
   foreach($text in @($prefixes[0],"$($prefixes[0]) open notepad",'open calculator','stop')){
    $stream=[IO.MemoryStream]::new()
    $voice.SetOutputToWaveStream($stream)
    $voice.Speak($text)
    $voice.SetOutputToNull()
    $stream.Position=0
    $engine.SetInputToWaveStream($stream)
    $r=$engine.Recognize()
    Write-Output "$text => $($r.Text) $($r.Confidence)"
    $engine.SetInputToNull()
    $stream.Dispose()
   }
   $voice.Dispose()
   exit
 }
 $engine.SetInputToDefaultAudioDevice()
 [Console]::WriteLine('READY')
 while($true){
   $r=$engine.Recognize([TimeSpan]::FromSeconds(5))
   if($null -ne $r -and $r.Confidence -ge 0.76){[Console]::WriteLine('HEARD '+$r.Text)}
 }
} finally {$engine.Dispose()}
