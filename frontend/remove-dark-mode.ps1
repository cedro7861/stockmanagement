$files = Get-ChildItem -Path "D:\stock-Management\frontend\src" -Recurse -Include "*.tsx","*.ts","*.jsx","*.js" | Where-Object { $_.FullName -notlike "*node_modules*" }

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw
    
    # Remove dark mode classes
    $newContent = $content -replace 'dark:[^\s"'']+\s?', ''
    
    # Only write to file if changes were made
    if ($content -ne $newContent) {
        Set-Content -Path $file.FullName -Value $newContent
        Write-Host "Updated: $($file.FullName)"
    }
}

Write-Host "Dark mode classes removed from all files."