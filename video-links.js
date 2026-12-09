// Display helper only. Filtering and random selection belong to the Python backend.
window.ChuniUI = {
  videoLink(chart) {
    return /^[\w-]{11}$/.test(chart.videoId || '')
      ? 'https://www.youtube.com/watch?v=' + chart.videoId
      : 'https://www.youtube.com/@chunithm_humen/search?query=' + encodeURIComponent(chart.title + ' ' + chart.difficulty + ' 9.0');
  }
};
